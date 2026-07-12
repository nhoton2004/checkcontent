# Danh sách Policy Sources chính thức

Bảng kê các tài liệu chính thức được lấy từ TikTok và Meta làm cơ sở dữ liệu cho Policy Pack (phiên bản `mvp-2026-07`).

| Nền tảng | Danh mục | Tài liệu chính thức | URL nguồn | Ngày snapshot | Risk level | Phiên bản | Ghi chú |
|---|---|---|---|---|---|---|---|
| TikTok | Overview | TikTok Community Guidelines | https://newsroom.tiktok.com/community-guidelines?lang=vi-VN | 2026-07-12 | Prohibited / Restricted / Warning | 2024H1update | Nguyên tắc cộng đồng tổng quan (scams, safety, regulated goods). |
| TikTok | Commercial | TikTok Regulated Commercial Activities | https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities | 2026-07-12 | Prohibited / Warning / Restricted | 2024H1update | Mua bán chất cấm, rượu bia, vape, pod, cá cược. |
| TikTok | Recommendation | For You Feed Eligibility | https://www.tiktok.com/safety/vi-VN/policies-and-engagement/overview | 2026-07-12 | Warning (Distribution risk) | 2024H1update | Các nội dung không bị xóa nhưng không được đề xuất lên FYP. |
| TikTok | AI Content | AI-Generated Content Disclosure | https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content | 2026-07-12 | Needs Disclosure / Warning | 2024H1update | Yêu cầu gắn nhãn AI, cấm deepfake không ghi nhận. |
| Meta | Overview | Meta Community Standards | https://transparency.meta.com/policies/community-standards | 2026-07-12 | Prohibited / Restricted / Warning | 2026-Q2 | Tiêu chuẩn áp dụng Facebook, Instagram, Threads, Messenger. |
| Meta | Scam | Fraud, Scams & Deceptive | https://transparency.meta.com/policies/community-standards/fraud-scams | 2026-07-12 | Prohibited / Restricted | 2026-Q2 | Cấm lừa đảo tài chính, đầu tư ảo, cam kết tiền tệ giả. |
| Meta | Commercial | Meta Advertising Standards | https://transparency.meta.com/policies/ad-standards | 2026-07-12 | Restricted / Needs Disclosure | 2026-Q2 | Quy định quảng cáo sản phẩm nhạy cảm, y tế, tài chính. |

---

## Cách đồng bộ policy mới

Khi có cập nhật chính sách từ các nền tảng:
1. Đọc nội dung cập nhật tại URL nguồn.
2. Cập nhật ngày snapshot tại bảng này (`Ngày snapshot` = YYYY-MM-DD).
3. Đánh lại `Phiên bản` của policy pack trong `services/policyPackService.js` (ví dụ từ `mvp-2026-07` lên `pack-2026-08`).
4. Chạy migration hoặc run script update rules.
5. Chạy regression tests để chắc chắn rule mới không gây xung đột.
