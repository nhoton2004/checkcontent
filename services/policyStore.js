import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import db from '../db/database.js';

const POLICY_DIR = path.resolve(process.cwd(), 'docs', 'policy-sources');
const CHUNK_SIZE = 700;
const CHUNK_OVERLAP = 100;

const SKIP_FILES = new Set(['README.md', 'POLICY_SOURCES.md', 'policy-sources.md']);

// ---------- extraction (mirror of scraper, kept dependency-free) ----------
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

function htmlToText(html) {
  let text = html.replace(/<!--[\s\S]*?-->/g, ' ');
  text = text.replace(/<(script|style|noscript|svg|head)[\s\S]*?<\/(script|style|noscript|svg|head)>/gi, ' ');
  text = text.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, lvl, inner) => `\n${'#'.repeat(Math.min(Number(lvl), 6))} ${stripTags(inner)}\n`);
  text = text.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `\n- ${stripTags(inner)}`);
  text = text.replace(/<\/?(p|div|br|section|article)[^>]*>/gi, '\n');
  text = text.replace(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi, (_, inner) => stripTags(inner) + ' | ');
  text = text.replace(/<\/tr>/gi, '\n');
  text = stripTags(text).replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n');
  return text.trim();
}

function parseFrontmatter(raw, fallback) {
  const meta = { ...fallback };
  const m = raw.match(/^---\n([\s\S]*?)\n---/);
  if (m) {
    for (const line of m[1].split('\n')) {
      const idx = line.indexOf(':');
      if (idx === -1) continue;
      const key = line.slice(0, idx).trim();
      let val = line.slice(idx + 1).trim();
      val = val.replace(/^["']|["']$/g, '');
      if (key && val) meta[key] = val;
    }
  }
  return meta;
}

function chunkText(text) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + CHUNK_SIZE, text.length);
    if (end < text.length) {
      const slice = text.slice(start, end);
      const lastBreak = Math.max(slice.lastIndexOf('\n'), slice.lastIndexOf('. '), slice.lastIndexOf(' '));
      if (lastBreak > CHUNK_SIZE * 0.5) end = start + lastBreak + 1;
    }
    chunks.push(text.slice(start, end).trim());
    if (end >= text.length) break;
    start = end - CHUNK_OVERLAP;
  }
  return chunks.filter(c => c.length > 0);
}

// ---------- ingestion ----------
export function ingestPolicyFiles() {
  if (!fs.existsSync(POLICY_DIR)) return { scanned: 0, ingested: 0 };

  let scanned = 0;
  let ingested = 0;
  const insert = db.prepare(`
    INSERT INTO policy_documents (
      id, platform, category, locale, title, source_url, chunk_index, content, fetched_at
    ) VALUES (@id, @platform, @category, @locale, @title, @source_url, @chunk_index, @content, @fetched_at)
    ON CONFLICT(id) DO UPDATE SET
      content = excluded.content,
      title = excluded.title,
      ingested_at = CURRENT_TIMESTAMP
  `);

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!/\.(md|html?)$/i.test(entry.name)) continue;
      if (SKIP_FILES.has(entry.name)) continue;

      scanned++;
      const raw = fs.readFileSync(full, 'utf8');
      const platformGuess = path.basename(path.dirname(full));
      const isHtml = /\.html?$/i.test(entry.name);
      const bodyText = isHtml ? htmlToText(raw) : raw.replace(/^---[\s\S]*?---/, '').trim();
      const meta = parseFrontmatter(raw, {
        platform: ['tiktok', 'meta'].includes(platformGuess) ? platformGuess : 'all',
        category: 'other',
        locale: 'en',
        title: entry.name,
        source_url: null,
        fetched_at: null
      });

      const chunks = chunkText(bodyText);
      for (let i = 0; i < chunks.length; i++) {
        const id = crypto
          .createHash('sha1')
          .update(`${meta.source_url || full}#${i}`)
          .digest('hex')
          .slice(0, 32);
        insert.run({
          id,
          platform: meta.platform || 'all',
          category: meta.category || 'other',
          locale: meta.locale || 'en',
          title: meta.title || entry.name,
          source_url: meta.source_url || null,
          chunk_index: i,
          content: chunks[i],
          fetched_at: meta.fetched_at || null
        });
        ingested++;
      }
    }
  };

  walk(POLICY_DIR);
  return { scanned, ingested };
}

// ---------- retrieval (RAG-lite) ----------
// Ánh xạ danh mục vi phạm sang danh mục tài liệu chính sách để truy xuất liên quan
const CATEGORY_MAP = {
  scam: ['fraud_scams', 'overview'],
  finance: ['fraud_scams'],
  health: ['regulated_goods'],
  regulated_goods: ['regulated_goods'],
  adult: ['sexual_solicitation'],
  toxic: ['overview'],
  hate_speech: ['overview'],
  misinformation: ['overview'],
  spam: ['overview'],
  violence: ['overview'],
  self_harm: ['overview'],
  harassment: ['overview'],
  banned_term: ['overview'],
  other: ['overview']
};

function expandCategories(categories) {
  const out = new Set(categories.filter(Boolean));
  for (const c of categories) {
    (CATEGORY_MAP[c] || []).forEach(m => out.add(m));
  }
  return [...out];
}

function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9À-ỹ\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 1);
}

export function getRelevantPolicies(platforms = [], categories = [], queryText = '', limit = 5) {
  const platformSet = new Set([...(platforms.length ? platforms : ['all']), 'all']);
  const catSet = new Set(expandCategories(categories));

  const rows = db.prepare(`
    SELECT * FROM policy_documents
    WHERE platform = 'all' OR platform IN (${[...platformSet].map(() => '?').join(',')})
  `).all(...platformSet);

  const queryTokens = tokenize(queryText);
  const queryTokenSet = new Set(queryTokens);

  const scored = rows.map(row => {
    let score = 0;
    if (catSet.has(row.category)) score += 5;
    if (queryText) {
      const lower = row.content.toLowerCase();
      for (const t of queryTokenSet) {
        if (t.length < 3) continue;
        const re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
        const matches = (lower.match(re) || []).length;
        score += Math.min(matches, 5);
      }
    }
    // small boost for title/exact category match
    return { row, score };
  });

  const top = scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  // Fallback: if nothing matched, return a few category-aligned chunks anyway
  const result = top.length
    ? top
    : scored
        .filter(s => catSet.has(s.row.category))
        .slice(0, limit);

  return result.map(s => ({
    platform: s.row.platform,
    category: s.row.category,
    title: s.row.title,
    sourceUrl: s.row.source_url,
    excerpt: s.row.content.slice(0, 400)
  }));
}
