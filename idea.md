Bạn nên xây theo hướng **“Content Pre-check / Policy Risk Scanner”**: không chỉ dò từ cấm, mà chấm rủi ro theo **ngữ cảnh, nền tảng và loại nội dung**. Tool này có thể giảm nguy cơ bị gỡ, hạn chế phân phối hoặc cần gắn nhãn, nhưng **không thể cam kết bài không flop**, vì phân phối còn phụ thuộc giữ chân người xem, tương tác, tính nguyên bản và nhiều tín hiệu xếp hạng khác. TikTok hiện tách cả nhóm quy định Community Guidelines và tiêu chuẩn đủ điều kiện vào For You feed. [tiktok](https://www.tiktok.com/community-guidelines/en/?s=tiktok&vimeo_search=desc)

## Mục tiêu sản phẩm

Người dùng dán caption, script video, hashtag, mô tả sản phẩm hoặc upload ảnh/video; tool trả về:

- **Điểm rủi ro:** 0–100, kèm mức Thấp / Trung bình / Cao / Không nên đăng.
- **Nền tảng áp dụng:** TikTok, Facebook, Instagram; có thể chọn thị trường Việt Nam.
- **Nhóm rủi ro:** nội dung nhạy cảm, quảng cáo/kinh doanh, claim sức khỏe, lừa đảo, spam, bản quyền, thông tin cá nhân, AI/deepfake, ngôn từ công kích.
- **Cụm từ hoặc câu bị đánh dấu**, lý do và chính sách liên quan.
- **Cách sửa an toàn hơn**, nhưng không làm tool tự “lách luật”.
- **Checklist trước khi đăng:** có quảng cáo tài trợ không, có dùng AI không, có claim hiệu quả/thu nhập không, có người dưới 18 tuổi không.

Facebook, Instagram, Messenger và Threads cùng dùng Meta Community Standards; các tiêu chuẩn này cũng áp dụng cho nội dung do AI tạo. [transparency.meta](https://transparency.meta.com/policies/community-standards/)

## Đừng làm “blacklist từ cấm” đơn thuần

Một danh sách từ nhạy cảm chỉ nên là lớp phát hiện ban đầu. Ví dụ từ “rượu”, “giảm cân”, “tiền”, “thuốc”, “súng” có thể hợp lệ trong ngữ cảnh giáo dục/tin tức, nhưng rủi ro cao hơn nếu đi kèm lời mời mua bán, cam kết kết quả, hướng dẫn sử dụng nguy hiểm hoặc nhắm tới trẻ vị thành niên.

Thiết kế nên dùng **hybrid engine** gồm 4 lớp:

| Lớp | Vai trò | Cách làm |
|---|---|---|
| Rule engine | Bắt nhanh từ khóa, regex, số điện thoại, link, giá tiền, CTA | Dictionary Việt/Anh, regex, cụm từ biến thể/teencode |
| Context scoring | Xem từ đó xuất hiện trong câu nào | Cửa sổ ngữ cảnh 1–2 câu, rule tổ hợp |
| AI classifier | Nhận diện ý định, hàm ý, claim phóng đại | LLM trả JSON theo taxonomy cố định |
| Human review | Xử lý trường hợp rủi ro cao hoặc mơ hồ | Cho người dùng xem lý do và tự sửa/duyệt |

TikTok có các nhóm chính sách riêng cho hàng hóa/hoạt động thương mại bị quản lý, lừa đảo, thông tin sai lệch, nội dung AI chỉnh sửa, spam và tính đủ điều kiện vào For You. [tiktok](https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities)

## Phạm vi MVP

Với stack Node.js/Express/SQLite mà bạn đã dùng cho Tikoder, mình khuyên làm MVP web trước, rồi mới mở rộng sang extension hoặc API. Dự án Tikoder của bạn đã có nền Node/Express/SQLite phù hợp để tái sử dụng pattern backend, API và database. [perplexity](https://www.perplexity.ai/search/80940d06-419a-42a8-955a-71e63ad37ad1)

### Input MVP

- Caption/post text.
- Script video hoặc nội dung OCR từ ảnh.
- Hashtag, link, CTA.
- Loại bài: bán hàng, review, kiến thức, giải trí, tuyển dụng, sức khỏe, tài chính.
- Nền tảng: TikTok / Facebook / Instagram.
- Có tài trợ hay tiếp thị liên kết?
- Có hình, giọng nói hoặc video do AI tạo/chỉnh sửa đáng kể?

### Output MVP

```json
{
  "overallRisk": 72,
  "level": "HIGH",
  "platforms": ["tiktok", "facebook"],
  "findings": [
    {
      "category": "health_claim",
      "severity": "high",
      "text": "giảm 10kg trong 7 ngày, cam kết hiệu quả",
      "reason": "Claim sức khỏe/kết quả tuyệt đối, thiếu căn cứ",
      "suggestion": "Bỏ cam kết; chỉ nêu trải nghiệm cá nhân có bối cảnh và nguồn đáng tin"
    }
  ],
  "requiredChecks": [
    "Kiểm tra disclosure quảng cáo/tài trợ",
    "Gắn nhãn AI nếu video/hình/giọng đã được tạo hoặc chỉnh sửa đáng kể"
  ],
  "safeRewrite": "..."
}
```

TikTok yêu cầu gắn nhãn cho một số nội dung AI chân thực được tạo hoặc chỉnh sửa đáng kể; họ nêu rõ việc bật nhãn AI tự nó không làm giảm phân phối nếu nội dung không vi phạm quy định. [support.tiktok](https://support.tiktok.com/pt_BR/using-tiktok/creating-videos/ai-generated-content)

## Taxonomy rủi ro

Tạo bảng `policy_rules` thay vì hard-code trong source để dễ cập nhật.

| Nhóm | Dấu hiệu cần quét | Cách xử lý |
|---|---|---|
| Scam/lừa đảo | “cam kết lợi nhuận”, “chuyển khoản trước”, quà tặng giả, giả mạo thương hiệu | Rủi ro cao, cảnh báo mạnh |
| Sức khỏe | Chữa bệnh, giảm cân cấp tốc, “100%”, “không tác dụng phụ” | Cảnh báo claim tuyệt đối, yêu cầu nguồn/bằng chứng |
| Tài chính | Kêu gọi đầu tư, lợi nhuận chắc chắn, tín hiệu giao dịch | Cảnh báo rủi ro và disclosure |
| Hàng hóa bị quản lý | Rượu, thuốc lá, vape, thuốc, súng, cờ bạc | Kiểm tra loại hàng, độ tuổi, lời mời mua/bán |
| Nội dung người lớn | Gợi dục, dịch vụ nhạy cảm, body exposure | Rủi ro cao hoặc không đăng |
| Công kích | Miệt thị, đe dọa, quấy rối, xúc phạm nhóm người | Gợi ý viết lại trung tính |
| Misinformation | Tin chưa kiểm chứng, khẳng định sự kiện/sức khỏe/chính trị | Yêu cầu nguồn hoặc giảm mức khẳng định |
| AI/deepfake | Clone giọng, đổi mặt, người thật nói điều họ chưa nói | Bắt buộc disclosure hoặc chặn tùy trường hợp |
| Bản quyền | Lời bài hát dài, reup video, ảnh/logo không có quyền | Cảnh báo quyền sử dụng, không kết luận pháp lý |
| Spam | Hashtag nhồi nhét, CTA lặp, link đáng ngờ | Đề xuất rút gọn, tự nhiên hơn |

Đặc biệt, TikTok nói nội dung AI dùng hình/giọng của người riêng tư hoặc dùng nhân vật công chúng để ủng hộ thương mại/chính trị có thể không được phép kể cả đã gắn nhãn. [support.tiktok](https://support.tiktok.com/pt_BR/using-tiktok/creating-videos/ai-generated-content)

## Kiến trúc đề xuất

```text
Web Client
  -> POST /api/analyze
  -> Normalize text + detect language
  -> Rule Engine
  -> AI Policy Classifier
  -> Risk Aggregator
  -> Policy/Rewrite Generator
  -> SQLite/PostgreSQL
  -> Result UI + audit log
```

### Backend

- **Node.js + Express:** hợp với stack hiện tại của bạn.
- **SQLite cho MVP:** lưu rule, lịch sử scan, feedback; chuyển PostgreSQL khi có nhiều người dùng/team.
- **Queue xử lý media:** dùng BullMQ/Redis khi bắt đầu OCR, speech-to-text hoặc phân tích video.
- **LLM gateway:** một service riêng, có schema JSON bắt buộc để tránh output lộn xộn.
- **Version policy:** mọi kết quả lưu `policy_version`, `model_version`, `analyzed_at`; chính sách thay đổi thì scan lại được.

### Bảng dữ liệu chính

- `platforms`: TikTok, Facebook, Instagram.
- `policy_categories`: scam, health_claim, regulated_goods…
- `policy_rules`: pattern, severity, platform, locale, trạng thái active.
- `scans`: nội dung đã quét, điểm tổng, platform, version.
- `findings`: từng lỗi, đoạn text, lý do, confidence, gợi ý sửa.
- `user_feedback`: “đúng”, “sai”, “đã đăng và bị cảnh báo/gỡ” để cải thiện rule.

**Không nên lưu vĩnh viễn nội dung nhạy cảm mặc định.** Hãy hash/ẩn bớt dữ liệu, thêm TTL xóa tự động và cho người dùng nút xóa lịch sử, vì nội dung có thể chứa số điện thoại, địa chỉ, thông tin khách hàng hoặc kịch bản kinh doanh.

## Luồng trải nghiệm

1. Người dùng chọn nền tảng và loại bài.
2. Dán nội dung, thêm hashtag/CTA và trả lời các checkbox disclosure.
3. Tool highlight cụm rủi ro ngay trên editor.
4. Bấm **Kiểm tra** để nhận điểm tổng, nhóm vi phạm và cách sửa.
5. Người dùng chọn **Áp dụng bản viết lại** hoặc sửa thủ công.
6. Quét lại trước khi copy caption/đăng bài.
7. Sau khi đăng, người dùng có thể phản hồi “được duyệt”, “bị hạn chế”, “bị gỡ” để tạo dữ liệu đánh giá thực tế.

UI nên phân biệt rõ:

- **Đỏ:** có khả năng vi phạm rõ, không nên đăng nguyên văn.
- **Cam:** nội dung mơ hồ, cần thêm ngữ cảnh/disclosure/nguồn.
- **Vàng:** không nhất thiết vi phạm nhưng có thể giảm phân phối hoặc gây hiểu nhầm.
- **Xanh:** chưa phát hiện rủi ro rõ rệt, không đồng nghĩa nền tảng đảm bảo duyệt.

## Prompt cho AI classifier

Không để AI trả lời kiểu chung chung. Ép output theo schema và yêu cầu nó **không hướng dẫn né kiểm duyệt**:

```text
Bạn là Content Policy Risk Analyzer.

Nhiệm vụ: phân tích nội dung do người dùng cung cấp để phát hiện rủi ro
vi phạm chính sách hoặc cần disclosure trên TikTok, Facebook và Instagram.

Nguyên tắc:
- Không khẳng định chắc chắn nền tảng sẽ gỡ bài.
- Không hướng dẫn thay chữ, dùng ký tự thay thế hoặc thủ thuật để lách kiểm duyệt.
- Phân tích theo ngữ cảnh, không chỉ dựa vào từ khóa.
- Phân biệt: prohibited, restricted, needs_disclosure, potentially_misleading, low_risk.
- Chỉ trích đúng đoạn văn bản tạo ra rủi ro.
- Nếu dữ liệu thiếu, đưa vào required_questions hoặc required_checks.
- Đề xuất bản sửa an toàn, trung thực, giữ ý nghĩa nhưng loại bỏ cam kết/phóng đại/lời mời hành vi rủi ro.

Trả về JSON hợp lệ theo schema:
{
  "overall_risk": 0-100,
  "risk_level": "LOW|MEDIUM|HIGH|CRITICAL",
  "findings": [{
    "platform": "tiktok|facebook|instagram|all",
    "category": "...",
    "decision": "prohibited|restricted|needs_disclosure|potentially_misleading|low_risk",
    "severity": 1-5,
    "confidence": 0-1,
    "quoted_text": "...",
    "reason_vi": "...",
    "safe_rewrite_vi": "...",
    "required_check": "..."
  }],
  "safe_caption_vi": "...",
  "limitations_vi": "Đây là đánh giá hỗ trợ, không phải quyết định của nền tảng."
}
```

## Lộ trình 6 tuần

### Tuần 1: Rulebook và UX

- Chốt 10 nhóm taxonomy ở trên.
- Làm 100–150 rule tiếng Việt/teencode ban đầu.
- Thiết kế màn input, kết quả highlight và lịch sử scan.
- Đọc chính sách từ nguồn chính thức, ghi URL, ngày kiểm tra, khu vực áp dụng và phiên bản rule.

### Tuần 2: Text scanner cơ bản

- Xây `POST /api/analyze`.
- Text normalization: lowercase, bỏ khoảng trắng dư, chuẩn hóa dấu, URL, emoji, teencode.
- Regex cho số điện thoại, link, giá, phần trăm, “cam kết”, “100%”, CTA mua hàng.
- Trả finding + score cơ bản.

### Tuần 3: AI context analysis

- Kết nối LLM với JSON schema.
- Kết hợp rule score và AI score; rule rõ ràng phải có trọng số cao hơn.
- Viết lại caption theo hướng compliant, nhưng hiển thị diff để người dùng tự quyết.

### Tuần 4: Platform packs

- Tạo rule pack riêng `tiktok-vi`, `meta-vi`.
- Bổ sung disclosure: AI-generated, branded content/affiliate, claim sức khỏe.
- Thêm bộ test tối thiểu 200 tình huống: hợp lệ, mơ hồ, rủi ro cao.

### Tuần 5: Media và feedback

- OCR ảnh bằng Tesseract hoặc dịch vụ vision.
- Speech-to-text cho script/audio ngắn.
- Form feedback sau scan và dashboard thống kê lỗi phổ biến.

### Tuần 6: Đánh giá và triển khai

- Đo precision/recall trên bộ test thủ công.
- Review đặc biệt các false positive: nội dung tin tức, giáo dục, cảnh báo cộng đồng.
- Log lỗi, rate limit, auth, xóa dữ liệu định kỳ.
- Deploy bản beta cho một nhóm creator/bán hàng nhỏ.

## Cách tính điểm

Đừng cộng dồn đơn giản tất cả lỗi. Có thể dùng:

\[
Risk = \min(100,\; 20 \times S_{max} + 10 \times N_{high} + 4 \times N_{medium} + P_{context})
\]

Trong đó \(S_{max}\) là severity cao nhất từ 1–5, \(N_{high}\) và \(N_{medium}\) là số phát hiện tương ứng, còn \(P_{context}\) là điểm phạt do tổ hợp nguy hiểm như “sức khỏe + cam kết + bán hàng”. Một finding thuộc nhóm cấm rõ ràng có thể đặt `hardBlock = true`, không phụ thuộc điểm tổng.

## Những điều cần tránh

- **Không gọi tool là “cam kết không flop”**: sai kỳ vọng và không thể kiểm chứng.
- **Không biến nó thành tool bypass moderation**: không gợi ý viết sai chính tả, thay ký tự, chèn dấu cách để qua bộ lọc.
- **Không dùng LLM làm nguồn luật duy nhất**: rule từ policy pack phải là nền tảng; AI chỉ hỗ trợ hiểu ngữ cảnh.
- **Không tự động đăng bài** ở bản đầu: chỉ xuất bản phân tích và đề xuất.
- **Không tuyên bố tư vấn pháp lý**: hiển thị disclaimer rõ ràng.

TikTok cũng nêu vi phạm có thể dẫn đến hành động thực thi ở cấp tài khoản; vì vậy kết quả tool nên được trình bày là “đánh giá rủi ro trước khi đăng”, không phải quyết định chính thức của nền tảng. [tiktok](https://www.tiktok.com/community-guidelines/en/?s=tiktok&vimeo_search=desc)
