/**
 * scrapePolicies.mjs
 * Cào nội dung chính sách chính thức từ các nền tảng (TikTok, Meta) và lưu
 * dưới dạng Markdown có frontmatter vào docs/policy-sources/<platform>/.
 *
 * Chạy:  node scripts/scrapePolicies.mjs
 *        node scripts/scrapePolicies.mjs --only tiktok
 *
 * Ghi chú: một số trang (TikTok/Meta) render bằng JS nên fetch thuần có thể
 * trả về ít nội dung. Khi đó hãy lưu snapshot HTML thủ công vào cùng thư mục,
 * script nạp (ingestPolicies.mjs) sẽ đọc cả .html và .md.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'docs', 'policy-sources');

const SOURCES = [
  {
    platform: 'tiktok',
    category: 'overview',
    locale: 'vi-VN',
    slug: 'community-guidelines',
    title: 'TikTok Community Guidelines',
    url: 'https://newsroom.tiktok.com/community-guidelines?lang=vi-VN'
  },
  {
    platform: 'tiktok',
    category: 'regulated_commercial',
    locale: 'en',
    slug: 'regulated-commercial-activities',
    title: 'TikTok Regulated Commercial Activities',
    url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
  },
  {
    platform: 'tiktok',
    category: 'ai_disclosure',
    locale: 'en',
    slug: 'ai-generated-content',
    title: 'TikTok AI-Generated Content Disclosure',
    url: 'https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content'
  },
  {
    platform: 'tiktok',
    category: 'recommendation',
    locale: 'vi-VN',
    slug: 'for-you-feed-eligibility',
    title: 'TikTok For You Feed Eligibility',
    url: 'https://www.tiktok.com/safety/vi-VN/policies-and-engagement/overview'
  },
  {
    platform: 'meta',
    category: 'overview',
    locale: 'en',
    slug: 'community-standards',
    title: 'Meta Community Standards',
    url: 'https://transparency.meta.com/policies/community-standards'
  },
  {
    platform: 'meta',
    category: 'fraud_scams',
    locale: 'en',
    slug: 'fraud-scams',
    title: 'Meta Fraud, Scams & Deceptive Practices',
    url: 'https://transparency.meta.com/policies/community-standards/fraud-scams'
  },
  {
    platform: 'meta',
    category: 'regulated_goods',
    locale: 'en',
    slug: 'regulated-goods',
    title: 'Meta Regulated Goods',
    url: 'https://transparency.meta.com/policies/community-standards/regulated-goods'
  },
  {
    platform: 'meta',
    category: 'sexual_solicitation',
    locale: 'en',
    slug: 'sexual-solicitation',
    title: 'Meta Sexual Solicitation',
    url: 'https://transparency.meta.com/policies/community-standards/sexual-solicitation'
  }
];

const USER_AGENT =
  'Mozilla/5.0 (compatible; ContentScanPolicyBot/1.0; +https://localhost)';

/**
 * Trích xuất văn bản dễ đọc từ HTML: giữ tiêu đề, đoạn, danh sách; loại bỏ
 * script/style/nav. Đây là bộ trích xuất nhẹ, không cần thư viện ngoài.
 */
function htmlToText(html) {
  let text = html;
  text = text.replace(/<!--[\s\S]*?-->/g, ' ');
  text = text.replace(/<(script|style|noscript|svg|head)[\s\S]*?<\/(script|style|noscript|svg|head)>/gi, ' ');

  // Headings -> markdown
  text = text.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, lvl, inner) => {
    const level = Math.min(Number(lvl), 6);
    return `\n${'#'.repeat(level)} ${stripTags(inner)}\n`;
  });
  // Lists
  text = text.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `\n- ${stripTags(inner)}`);
  // Paragraphs & divs -> newline
  text = text.replace(/<\/?(p|div|br|section|article)[^>]*>/gi, '\n');
  // Tables: giữ text ô
  text = text.replace(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi, (_, inner) => stripTags(inner) + ' | ');
  text = text.replace(/<\/tr>/gi, '\n');

  text = stripTags(text);
  // Collapse whitespace
  text = text.replace(/[ \t]+/g, ' ');
  text = text.replace(/\n{3,}/g, '\n\n');
  return text.trim();
}

function stripTags(s) {
  return s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();
}

function toMarkdown(source, content) {
  const frontmatter = [
    '---',
    `platform: ${source.platform}`,
    `category: ${source.category}`,
    `locale: ${source.locale}`,
    `title: "${source.title.replace(/"/g, "'")}"`,
    `source_url: ${source.url}`,
    `fetched_at: ${new Date().toISOString()}`,
    '---',
    '',
    `# ${source.title}`,
    '',
    `> Nguồn: ${source.url}`,
    '',
    content
  ].join('\n');
  return frontmatter;
}

async function fetchUrl(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml' },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timeout);
  }
}

async function main() {
  const only = process.argv.includes('--only')
    ? process.argv[process.argv.indexOf('--only') + 1]
    : null;

  const targets = only ? SOURCES.filter(s => s.platform === only) : SOURCES;
  let ok = 0;

  for (const source of targets) {
    const dir = path.join(OUT_DIR, source.platform);
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${source.slug}.md`);

    try {
      console.log(`→ Cào: ${source.title} (${source.url})`);
      const html = await fetchUrl(source.url);
      const text = htmlToText(html);
      if (text.length < 200) {
        console.warn(`  ! Nội dung quá ngắn (${text.length} ký tự) – trang có thể render bằng JS. Lưu nguyên trạng để xem xét.`);
      }
      fs.writeFileSync(file, toMarkdown(source, text));
      console.log(`  ✓ Đã lưu ${file} (${text.length} ký tự)`);
      ok++;
    } catch (err) {
      console.error(`  ✗ Lỗi: ${err.message}`);
    }
  }

  console.log(`\nHoàn tất: ${ok}/${targets.length} nguồn được cào.`);
  console.log('Tiếp theo: chạy `npm run ingest` để nạp vào DB.');
}

main();
