# Policy Sources

Giới thiệu về thư mục lưu trữ policy sources (chính sách chính thức) để xây dựng policy pack có cấu trúc (JSON rules, category taxonomy, summary).

## Cách sử dụng
1. **Lưu file chính sách chính thức** (PDF/HTML/Web page). Hỗ trợ bằng cách upload file hoặc cung cấp URL.
2. Đối với nguồn online thường bị Cloudflare chặn, bạn có thể lưu một **snapshot HTML** thông qua browser hoặc chuyển sang markdown.
3. Script phân tích sẽ đọc các file này, tóm tắt policy sources, kết hợp thành `POLICY_SOURCES.md`.
4. Quy trình tạo rule sẽ chuyển CSV/snapshot thành JSON: `policy_rules` (ID, platform, category, pattern, severity, risk_action, etc.).
5. Seed rules vào SQLite database bằng `db/seedRules.js`.

## Cấu trúc thư mục

```
docs/policy-sources/
├── tiktok/                 # TikTok Community Guidelines + AI content + regulated goods
├── meta/                   # Meta Community Standards (Facebook/IG/Threads)
├── policy_sources.md       # Bảng: source_url | locale | category | risk_level | last_reviewed | last_snapshot_at
└── README.md              # Cách làm (này)
```

## Toàn bộ quy trình

1️⃣ **Input file** - PDF, HTML, Markdown, hoặc snapshot (ví dụ: content.txt xuất từ web_extract)
2️⃣ **Parser** – Nhanh chóng loại bỏ nội dung HTML, lưu lại nội dung rõ ràng và metadata:
   - `policy_url`
   - `policy_version`
   - `locale` (ví dụ: "vi-VN", "en-US")
   - `category` (scam, health, finance, regulated_goods, adult, toxic, misinformation, safety, ai_disclosure, etc.)
   - `risk_level` (prohibited, restricted, warning, needs_disclosure)
3️⃣ **Địa chỉ feature** – Thêm `last_reviewed_at` (ngày gốc chính sách) và `last_snapshot_at` (ngày đọc snapshot)
4️⃣ **Rule gen** – Ánh xạ policy sources sang `policy_rules` JSON:
   - `id` (UUID)
   - `platform` (có thể là TikTok, Meta, hoặc "all")
   - `category` (thống nhất từ bảng taxonomy)
   - `title` (tóm tắt ngắn gọn)
   - `pattern`, `pattern_type`
   - `severity`
   - `risk_action` (prohibited, restricted, warning, needs_disclosure)
   - `explanation`
   - `safe_guidance`
   - `policy_url`, `policy_version`, `last_reviewed_at`
   - `source` = "policy-sources"
5️⃣ **Seed** – Chạy `db/seedRules.js` sẽ chèn rules vào SQLite, nếu chưa có (insert duy nhất).
6️⃣ **Test** – Chạy `npm run test` để xác nhận Rule Engine hoạt động.

## Ví dụ seed rules (từ db/seedRules.js)

```json
{
  "platform": "all",
  "category": "health",
  "title": "Cam kết kết quả sức khỏe tuyệt đối",
  "pattern": "cam kết|đảm bảo|100% hiệu quả",
  "pattern_type": "regex",
  "severity": 4,
  "risk_action": "warning",
  "explanation": "Nội dung đưa ra bảo đảm hoặc kết quả tuyệt đối về sức khỏe.",
  "safe_guidance": "Bỏ cam kết tuyệt đối; nêu trải nghiệm có điều kiện và khuyến khích tham khảo chuyên gia khi phù hợp.",
  "policy_url": "OFFICIAL_SOURCE_URL",
  "policy_version": "tiktok-meta-review-2026-07",
  "last_reviewed_at": "2026-07-12"
}
```

## Nơi tìm policy sources mới

### TikTok
- **Policy chính thức**: https://newsroom.tiktok.com/community-guidelines?lang=en
- **AI-generated content disclosure**: https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content
- **Regulated goods** (thuốc lá điện tử, rượu, cờ bạc, v.v.): https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities
- **For You eligibility** (content bị loại khỏi feed): https://www.tiktok.com/safety/vi-VN/policies-and-engagement/overview

### Meta (Facebook/Instagram/Threads)
- **Community Standards**: https://transparency.meta.com/policies/community-standards
- **Fraud, Scams & Deceptive Practices**: https://transparency.meta.com/policies/community-standards/fraud-scams
- **Sexual solicitation**: https://transparency.meta.com/policies/community-standards/sexual-solicitation
- **Violence and incitement**: https://transparency.meta.com/policies/community-standards/violence-incitement
- **Regulated content** (tài chính, bảo hiểm, thuốc, v.v.): https://transparency.meta.com/policies/community-standards/regulated-goods

## Lưu ý về rate-limit và Cloudflare

- BrowserOS hay Terminal đều có chung vấn đề bảo mật khi truy cập trang policy trực tiếp.
- Dựa vào các cách:
  1. **Upload snapshot/HTML** (ví dụ: file header content từ DevTools);
  2. **Dùng công cụ web_extract** qua trình biên dịch/chỉ định backend;
  3. **Dùng PDF export** (nhiều policy auto cho tải về).
- Nếu cần thêm source, tải file>upload vào workspace. Tôi sẽ xử lý.

## Bắt đầu

Bạn chỉ cần gửi file hoặc URL và tôi sẽ:
- Tạo thư mục (tiktok/, meta/).
- Lưu file đúng tên (policy.md, guidelines.pdf, snapshots/tiktok-community-guidelines-2024-07-12.html).
- Tạo `docs/policy-sources.md`.
- Seed `policy_rules` và đưa nó vào test.

**Bắt đầu thôi:** đưa một file policy sources (hoặc link) và tôi sẽ parse!