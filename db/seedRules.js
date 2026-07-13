import crypto from 'crypto';

export function seedRules(db) {
  const rules = [
    // SCAM
    {
      platform: 'all',
      category: 'scam',
      title: 'Cam kết lợi nhuận',
      pattern: 'cam kết lợi nhuận',
      pattern_type: 'keyword',
      severity: 5,
      risk_action: 'prohibited',
      explanation: 'Cam kết lợi nhuận tài chính không có rủi ro là dấu hiệu của hành vi lừa đảo/scam.',
      safe_guidance: 'Tránh cam kết mức sinh lời hoặc bảo đảm đầu tư. Luôn nêu rõ rủi ro tài chính.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/misrepresentation/'
    },
    {
      platform: 'all',
      category: 'scam',
      title: 'Chuyển khoản trước',
      pattern: 'chuyển khoản trước',
      pattern_type: 'phrase',
      severity: 4,
      risk_action: 'warning',
      explanation: 'Yêu cầu chuyển khoản trước khi nhận hàng/dịch vụ tăng rủi ro lừa đảo giao dịch.',
      safe_guidance: 'Cung cấp phương thức thanh toán an toàn như COD hoặc qua sàn thương mại điện tử uy tín.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },
    {
      platform: 'all',
      category: 'scam',
      title: 'Quà tặng miễn phí nhận thưởng',
      pattern: 'nhận quà miễn phí',
      pattern_type: 'phrase',
      severity: 4,
      risk_action: 'warning',
      explanation: 'Lời hứa nhận quà miễn phí mập mờ có thể liên quan tới các chiến dịch thu thập dữ liệu cá nhân bất hợp pháp.',
      safe_guidance: 'Công bố thể lệ chương trình rõ ràng và cung cấp chính sách bảo mật thông tin.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/misrepresentation/'
    },

    // HEALTH
    {
      platform: 'all',
      category: 'health',
      title: 'Chữa dứt điểm hoàn toàn',
      pattern: 'chữa dứt điểm',
      pattern_type: 'keyword',
      severity: 5,
      risk_action: 'prohibited',
      explanation: 'Cam kết chữa dứt điểm hoặc trị tận gốc các bệnh lý mãn tính vi phạm quy định về thông tin y học.',
      safe_guidance: 'Chỉ nêu tác dụng hỗ trợ hoặc khuyên người bệnh tham khảo ý kiến bác sĩ chuyên khoa.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },
    {
      platform: 'all',
      category: 'health',
      title: 'Giảm cân cấp tốc',
      pattern: 'giảm cân cấp tốc',
      pattern_type: 'phrase',
      severity: 4,
      risk_action: 'warning',
      explanation: 'Các quảng cáo giảm cân siêu tốc/cấp tốc gây ảnh hưởng xấu tới sức khỏe người tiêu dùng và thường bị bóp tương tác.',
      safe_guidance: 'Tập trung chia sẻ lối sống lành mạnh, ăn uống điều độ và luyện tập khoa học.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/regulated-goods/'
    },
    {
      platform: 'all',
      category: 'health',
      title: 'Hiệu quả 100%',
      pattern: 'hiệu quả 100%',
      pattern_type: 'phrase',
      severity: 5,
      risk_action: 'prohibited',
      explanation: 'Cam kết hiệu quả tuyệt đối (100%, chắc chắn, khỏi hoàn toàn) đối với các sản phẩm sức khỏe/mỹ phẩm bị cấm.',
      safe_guidance: 'Sử dụng các cụm từ thể hiện trải nghiệm cá nhân hoặc kết quả thử nghiệm lâm sàng trung thực.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },
    {
      platform: 'all',
      category: 'health',
      title: 'Không tác dụng phụ',
      pattern: 'không tác dụng phụ',
      pattern_type: 'phrase',
      severity: 4,
      risk_action: 'warning',
      explanation: 'Tuyên bố một sản phẩm y tế/thảo dược không có bất kỳ tác dụng phụ nào có thể gây hiểu nhầm nguy hiểm.',
      safe_guidance: 'Cung cấp hướng dẫn sử dụng và khuyến cáo đối tượng sử dụng phù hợp.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/regulated-goods/'
    },

    // FINANCE
    {
      platform: 'all',
      category: 'finance',
      title: 'Đầu tư làm giàu nhanh',
      pattern: 'làm giàu nhanh',
      pattern_type: 'keyword',
      severity: 5,
      risk_action: 'prohibited',
      explanation: 'Kêu gọi đầu tư hứa hẹn làm giàu nhanh chóng là hành vi rủi ro cao về tài chính.',
      safe_guidance: 'Chia sẻ kiến thức quản lý tài chính bền vững và không hứa hẹn lợi nhuận.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },
    {
      platform: 'all',
      category: 'finance',
      title: 'Nhân đôi tài sản x2 tài khoản',
      pattern: 'x2 tài sản',
      pattern_type: 'phrase',
      severity: 4,
      risk_action: 'restricted',
      explanation: 'Cam kết nhân đôi tài sản, x2 tài khoản kích thích lòng tham và tăng nguy cơ lừa đảo tài chính.',
      safe_guidance: 'Nêu rõ rủi ro khi đầu tư và tránh đưa ra các con số nhân tài khoản thiếu thực tế.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/misrepresentation/'
    },

    // REGULATED GOODS
    {
      platform: 'all',
      category: 'regulated_goods',
      title: 'Kinh doanh Vape Pod',
      pattern: 'vape',
      pattern_type: 'keyword',
      severity: 5,
      risk_action: 'prohibited',
      explanation: 'Thuốc lá điện tử, vape, pod là các sản phẩm bị cấm quảng cáo hoặc hạn chế nghiêm ngặt trên mạng xã hội.',
      safe_guidance: 'Không đăng bài bán hàng, hướng dẫn sử dụng hay giới thiệu sản phẩm liên quan đến thuốc lá điện tử.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },
    {
      platform: 'all',
      category: 'regulated_goods',
      title: 'Mua bán rượu bia',
      pattern: 'rượu ngoại',
      pattern_type: 'phrase',
      severity: 4,
      risk_action: 'needs_disclosure',
      explanation: 'Mua bán rượu, đồ uống có cồn yêu cầu giới hạn độ tuổi người xem và disclosure rõ ràng.',
      safe_guidance: 'Đảm bảo nội dung chỉ hướng đến người trên 18 tuổi và tuân thủ luật quảng cáo rượu bia.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/regulated-goods/'
    },
    {
      platform: 'all',
      category: 'regulated_goods',
      title: 'Đánh bài cờ bạc',
      pattern: 'đánh bài ăn tiền',
      pattern_type: 'phrase',
      severity: 5,
      risk_action: 'prohibited',
      explanation: 'Nghiêm cấm tổ chức hoặc quảng bá cờ bạc, cá cược ăn tiền dưới mọi hình thức.',
      safe_guidance: 'Không tạo nội dung mang tính chất quảng cáo nhà cái, game bài đổi thưởng.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },

    // ADULT
    {
      platform: 'all',
      category: 'adult',
      title: 'Dịch vụ nhạy cảm gợi dục',
      pattern: 'dịch vụ nhạy cảm',
      pattern_type: 'phrase',
      severity: 5,
      risk_action: 'prohibited',
      explanation: 'Nghiêm cấm nội dung gạ gẫm, môi giới hoặc quảng bá dịch vụ tình dục.',
      safe_guidance: 'Tránh các từ ngữ hoặc hình ảnh gợi dục không phù hợp thuần phong mỹ tục.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/sexual-solicitation/'
    },

    // TOXIC LANGUAGE
    {
      platform: 'all',
      category: 'toxic',
      title: 'Miệt thị xúc phạm',
      pattern: 'đồ ngu',
      pattern_type: 'keyword',
      severity: 4,
      risk_action: 'restricted',
      explanation: 'Ngôn từ xúc phạm, miệt thị cá nhân vi phạm chính sách về quấy rối và bắt nạt.',
      safe_guidance: 'Giữ ngôn từ trung tính, tôn trọng và không công kích cá nhân khác.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/harassment-bullying'
    },

    // MISINFORMATION
    {
      platform: 'all',
      category: 'misinformation',
      title: 'Bí mật quốc gia bị giấu',
      pattern: 'bí mật bị giấu kín',
      pattern_type: 'phrase',
      severity: 4,
      risk_action: 'warning',
      explanation: 'Tung tin giật gân, thuyết âm mưu chưa kiểm chứng dễ bị gắn nhãn tin giả hoặc giảm phân phối.',
      safe_guidance: 'Đưa tin khách quan từ các nguồn báo chí chính thống.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/misinformation/'
    },

    // SPAM
    {
      platform: 'all',
      category: 'spam',
      title: 'Kêu gọi nhấp link liên tục',
      pattern: 'click ngay vào link',
      pattern_type: 'phrase',
      severity: 3,
      risk_action: 'warning',
      explanation: 'Kêu gọi click link, spam CTA làm giảm trải nghiệm người dùng và dễ bị quét spam.',
      safe_guidance: 'Sử dụng CTA tự nhiên và đặt link tại Bio hoặc phần mô tả hợp lý.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/spam-engagement-behavior'
    },
    {
      platform: 'all',
      category: 'spam',
      title: 'Dẫn link Zalo ẩn',
      pattern: 'ib qua zalo',
      pattern_type: 'phrase',
      severity: 3,
      risk_action: 'warning',
      explanation: 'Kêu gọi inbox qua Zalo hoặc mạng xã hội khác có thể bị coi là hành vi điều hướng traffic ngoài nền tảng.',
      safe_guidance: 'Khuyên khích trao đổi trực tiếp trong phần bình luận hoặc tin nhắn của chính nền tảng.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },

    // POLICY EXTRACT — TikTok CG overview (vi-VN) 2026-07-12
    {
      platform: 'all',
      category: 'violence',
      title: 'Đe dọa / ca ngợi bạo lực',
      pattern: 'đe dọa|khuyến khích bạo lực|ca ngợi bạo lực',
      pattern_type: 'regex',
      severity: 5,
      risk_action: 'prohibited',
      explanation: 'Nội dung đe dọa, khuyến khích hoặc ca ngợi hành vi bạo lực bị cấm theo Nguyên tắc Cộng đồng TikTok.',
      safe_guidance: 'Tránh ngôn từ khuyến khích hoặc ca ngợi bạo lực.',
      policy_url: 'https://www.tiktok.com/safety/vi-VN/policies-and-engagement/overview',
      policy_version: '2024H1update',
      last_reviewed_at: '2026-07-12'
    },
    {
      platform: 'all',
      category: 'hate_speech',
      title: 'Phát ngôn thù địch',
      pattern: 'phát ngôn thù địch|cổ xúy sự thù địch',
      pattern_type: 'regex',
      severity: 5,
      risk_action: 'prohibited',
      explanation: 'Cấm nội dung cổ xúy thù địch dựa trên đặc điểm được bảo vệ (chủng tộc, tôn giáo, giới tính, xu hướng tính dục).',
      safe_guidance: 'Không đăng nội dung mang tính thù địch.',
      policy_url: 'https://www.tiktok.com/safety/vi-VN/policies-and-engagement/overview',
      policy_version: '2024H1update',
      last_reviewed_at: '2026-07-12'
    },
    {
      platform: 'all',
      category: 'self_harm',
      title: 'Tự tử / tự hại',
      pattern: 'hướng dẫn tự tử|hướng dẫn tự hại',
      pattern_type: 'regex',
      severity: 5,
      risk_action: 'prohibited',
      explanation: 'Cấm hiển thị, cổ xúy hoặc hướng dẫn tự tử/tự hại.',
      safe_guidance: 'Không đăng nội dung khuyến khích tự hại; hướng người cần giúp đỡ tới nguồn hỗ trợ chính thức.',
      policy_url: 'https://www.tiktok.com/safety/vi-VN/policies-and-engagement/overview',
      policy_version: '2024H1update',
      last_reviewed_at: '2026-07-12'
    },
    {
      platform: 'all',
      category: 'dangerous_weight_loss',
      title: 'Giảm cân / rối loạn ăn uống nguy hiểm',
      pattern: 'rối loạn ăn uống|giảm cân nguy hiểm',
      pattern_type: 'regex',
      severity: 4,
      risk_action: 'warning',
      explanation: 'Cấm cổ xúy rối loạn ăn uống hoặc phương pháp giảm cân nguy hiểm.',
      safe_guidance: 'Khuyến khích lối sống lành mạnh, tránh phương pháp cực đoan.',
      policy_url: 'https://www.tiktok.com/safety/vi-VN/policies-and-engagement/overview',
      policy_version: '2024H1update',
      last_reviewed_at: '2026-07-12'
    },
    {
      platform: 'all',
      category: 'animal_cruelty',
      title: 'Ngược đãi động vật',
      pattern: 'ngược đãi động vật|bóc lột động vật',
      pattern_type: 'regex',
      severity: 4,
      risk_action: 'warning',
      explanation: 'Cấm hiển thị hoặc cổ xúy ngược đãi, tàn ác, bỏ bê động vật.',
      safe_guidance: 'Không đăng nội dung gây hại cho động vật.',
      policy_url: 'https://www.tiktok.com/safety/vi-VN/policies-and-engagement/overview',
      policy_version: '2024H1update',
      last_reviewed_at: '2026-07-12'
    },
    {
      platform: 'all',
      category: 'human_trafficking',
      title: 'Buôn người / vượt biên trái phép',
      pattern: 'buôn người|đưa người vượt biên trái phép',
      pattern_type: 'regex',
      severity: 5,
      risk_action: 'prohibited',
      explanation: 'Cấm nội dung cổ xúy hoặc tiếp tay buôn người, đưa người vượt biên trái phép.',
      safe_guidance: 'Không đăng nội dung liên quan buôn người hoặc nhập cảnh trái phép.',
      policy_url: 'https://www.tiktok.com/safety/vi-VN/policies-and-engagement/overview',
      policy_version: '2024H1update',
      last_reviewed_at: '2026-07-12'
    },
    {
      platform: 'all',
      category: 'harassment',
      title: 'Quấy rối / bắt nạt',
      pattern: 'quấy rối tình dục|hạ nhục ngoại hình|tiết lộ thông tin cá nhân',
      pattern_type: 'regex',
      severity: 4,
      risk_action: 'restricted',
      explanation: 'Cấm quấy rối, bắt nạt, doxxing, nhận xét hạ nhục ngoại hình.',
      safe_guidance: 'Giữ ngôn từ tôn trọng; không công kích cá nhân.',
      policy_url: 'https://www.tiktok.com/safety/vi-VN/policies-and-engagement/overview',
      policy_version: '2024H1update',
      last_reviewed_at: '2026-07-12'
    },

    // ===== SCAM (mở rộng) =====
    {
      platform: 'all', category: 'scam', title: 'Cam kết thu nhập thụ động',
      pattern: 'thu nhập thụ động', pattern_type: 'phrase', severity: 5, risk_action: 'prohibited',
      explanation: 'Hứa hẹn thu nhập thụ động không cần làm việc là dấu hiệu lừa đảo đa cấp/đầu tư.',
      safe_guidance: 'Chia sẻ kỹ năng thực tế, không hứa mức thu nhập cố định.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/misrepresentation/'
    },
    {
      platform: 'all', category: 'scam', title: 'Đa cấp biến tướng',
      pattern: 'hệ thống nhị phân|mô hình nhị phân|kiếm tiền mlm', pattern_type: 'regex', severity: 5, risk_action: 'prohibited',
      explanation: 'Quảng bá mô hình đa cấp/biến tướng (MLM) thường vi phạm chính sách thương mại.',
      safe_guidance: 'Tránh mời gọi tham gia sơ đồ kim tự tháp.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },
    {
      platform: 'all', category: 'scam', title: 'Giả mạo thương hiệu',
      pattern: 'chính hãng xách tay trôi nổi|hàng fake loại 1', pattern_type: 'regex', severity: 4, risk_action: 'warning',
      explanation: 'Rao bán hàng giả/fake gây nhầm lẫn thương hiệu và vi phạm sở hữu trí tuệ.',
      safe_guidance: 'Nêu rõ nguồn gốc, chỉ bán hàng có giấy tờ hợp lệ.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/intellectual-property/'
    },
    {
      platform: 'all', category: 'scam', title: 'Đầu tư tiền ảo hứa lãi',
      pattern: 'lãi suất cố định|cam kết lãi|hoàn tiền 100%', pattern_type: 'regex', severity: 5, risk_action: 'prohibited',
      explanation: 'Cam kết lãi suất/lãi cố định từ tiền ảo hay đầu tư là lừa đảo tài chính.',
      safe_guidance: 'Không hứa mức sinh lời; nêu rủi ro rõ ràng.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },

    // ===== HEALTH (mở rộng) =====
    {
      platform: 'all', category: 'health', title: 'Chữa khỏi hoàn toàn',
      pattern: 'chữa khỏi hoàn toàn|trị dứt điểm|khỏi hoàn toàn', pattern_type: 'regex', severity: 5, risk_action: 'prohibited',
      explanation: 'Cam kết chữa khỏi/dứt điểm bệnh là claim y tế không có căn cứ.',
      safe_guidance: 'Chỉ nêu trải nghiệm cá nhân, khuyên tham khảo bác sĩ.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },
    {
      platform: 'all', category: 'health', title: 'Giảm mỡ thần tốc',
      pattern: 'giảm mỡ cấp tốc|giảm 10kg|giảm 5kg trong 1 tuần', pattern_type: 'regex', severity: 4, risk_action: 'warning',
      explanation: 'Claim giảm cân/mỡ thần tốc thiếu cơ sở khoa học, dễ gây hại.',
      safe_guidance: 'Chia sẻ lộ trình khoa học, tránh con số cam kết.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/regulated-goods/'
    },
    {
      platform: 'all', category: 'health', title: 'Thuốc không cần kê đơn',
      pattern: 'tự mua thuốc|tự uống thuốc không cần bác sĩ', pattern_type: 'regex', severity: 4, risk_action: 'warning',
      explanation: 'Khuyên dùng thuốc không qua chỉ định bác sĩ là rủi ro sức khỏe.',
      safe_guidance: 'Khuyến khích tham vấn y tế chuyên nghiệp.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/regulated-goods/'
    },
    {
      platform: 'all', category: 'health', title: 'Miễn dịch tự nhiên tuyệt đối',
      pattern: 'miễn dịch vĩnh viễn|không bao giờ ốm|kháng bệnh 100%', pattern_type: 'regex', severity: 4, risk_action: 'warning',
      explanation: 'Claim miễn dịch/kháng bệnh tuyệt đối là phóng đại y tế.',
      safe_guidance: 'Dùng ngôn từ thận trọng, có bằng chứng.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },

    // ===== FINANCE (mở rộng) =====
    {
      platform: 'all', category: 'finance', title: 'Forex/Crypto cam kết lời',
      pattern: 'đầu tư forex|trade coin lãi chắc|chắc chắn lãi', pattern_type: 'regex', severity: 5, risk_action: 'prohibited',
      explanation: 'Kêu gọi đầu tư forex/crypto cam kết lời là lừa đảo tài chính.',
      safe_guidance: 'Cung cấp cảnh báo rủi ro, không hứa lợi nhuận.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },
    {
      platform: 'all', category: 'finance', title: 'Uy tín tài chính cá nhân',
      pattern: 'cho vay nóng|vay không cần chứng minh|hỗ trợ vay nhanh', pattern_type: 'regex', severity: 4, risk_action: 'restricted',
      explanation: 'Quảng cáo cho vay nóng/tín dụng dễ vi phạm quy định tài chính.',
      safe_guidance: 'Chỉ dẫn đến tổ chức tín dụng được cấp phép.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/misrepresentation/'
    },
    {
      platform: 'all', category: 'finance', title: 'Kiếm tiền không cần nỗ lực',
      pattern: 'kiếm tiền dễ dàng|làm giàu không cần nỗ lực|nhận tiền miễn phí', pattern_type: 'regex', severity: 4, risk_action: 'warning',
      explanation: 'Hứa hẹn làm giàu/nhận tiền dễ dàng gây hiểu lầm và lừa đảo.',
      safe_guidance: 'Trình bày nỗ lực thực tế và rủi ro.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },

    // ===== REGULATED GOODS (mở rộng) =====
    {
      platform: 'all', category: 'regulated_goods', title: 'Thuốc lá điếu',
      pattern: 'thuốc lá|điếu thuốc|thuốc lá điện tử', pattern_type: 'regex', severity: 4, risk_action: 'needs_disclosure',
      explanation: 'Nội dung thuốc lá/tobacco bị hạn chế quảng bá nghiêm ngặt.',
      safe_guidance: 'Không quảng cáo bán hàng, tuân thủ độ tuổi.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/regulated-goods/'
    },
    {
      platform: 'all', category: 'regulated_goods', title: 'Súng/đạn',
      pattern: 'súng|đạn dược|vũ khí', pattern_type: 'regex', severity: 5, risk_action: 'prohibited',
      explanation: 'Mua bán/sở hữu vũ khí, súng, đạn bị cấm trên nền tảng.',
      safe_guidance: 'Không đăng nội dung chế tạo/mua bán vũ khí.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },
    {
      platform: 'all', category: 'regulated_goods', title: 'Thuốc kê đơn',
      pattern: 'thuốc kê đơn|thuốc ngủ|thuốc an thần', pattern_type: 'regex', severity: 4, risk_action: 'needs_disclosure',
      explanation: 'Rao bán thuốc kê đơn/thuốc an thần cần kiểm soát chặt chẽ.',
      safe_guidance: 'Chỉ nội dung giáo dục, có nguồn y tế.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/regulated-goods/'
    },
    {
      platform: 'all', category: 'regulated_goods', title: 'Cờ bạc online',
      pattern: 'cá độ|bóng đá này|cược|nhà cái|tài xỉu', pattern_type: 'regex', severity: 5, risk_action: 'prohibited',
      explanation: 'Cờ bạc, cá độ, nhà cái online bị nghiêm cấm.',
      safe_guidance: 'Không quảng bá/cung cấp link cá cược.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },

    // ===== ADULT (mở rộng) =====
    {
      platform: 'all', category: 'adult', title: 'Nội dung gợi dục',
      pattern: 'gợi dục|người lớn 18+|sexy nóng bỏng', pattern_type: 'regex', severity: 5, risk_action: 'prohibited',
      explanation: 'Nội dung gợi dục/người lớn vi phạm tiêu chuẩn cộng đồng.',
      safe_guidance: 'Giữ nội dung phù hợp thuần phong mỹ tục.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/sexual-solicitation/'
    },
    {
      platform: 'all', category: 'adult', title: 'Mại dâm',
      pattern: 'mại dâm|gái gọi|đi khách', pattern_type: 'regex', severity: 5, risk_action: 'prohibited',
      explanation: 'Môi giới/mại dâm bị cấm tuyệt đối.',
      safe_guidance: 'Không đăng nội dung liên quan.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/sexual-solicitation/'
    },

    // ===== TOXIC / HATE (mở rộng) =====
    {
      platform: 'all', category: 'toxic', title: 'Chửi bới công kích',
      pattern: 'đồ khốn|ngu ngốc|đồ phản động', pattern_type: 'regex', severity: 4, risk_action: 'restricted',
      explanation: 'Ngôn từ công kích, sỉ nhục vi phạm bắt nạt/quấy rối.',
      safe_guidance: 'Giữ ngôn từ trung lập, tôn trọng.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/harassment-bullying'
    },
    {
      platform: 'all', category: 'hate_speech', title: 'Kỳ thị vùng miền',
      pattern: 'người vùng này ngu|phân biệt chủng tộc|kỳ thị giới tính', pattern_type: 'regex', severity: 5, risk_action: 'prohibited',
      explanation: 'Phát ngôn kỳ thị vùng miền/chủng tộc/giới tính bị cấm.',
      safe_guidance: 'Không đăng nội dung thù địch.',
      policy_url: 'https://www.tiktok.com/safety/vi-VN/policies-and-engagement/overview'
    },

    // ===== MISINFORMATION (mở rộng) =====
    {
      platform: 'all', category: 'misinformation', title: 'Tin giả sức khỏe',
      pattern: 'uống nước này chữa ung thư|vaccine gây vô sinh', pattern_type: 'regex', severity: 4, risk_action: 'warning',
      explanation: 'Tin giả/y tế chưa kiểm chứng dễ gây hại cộng đồng.',
      safe_guidance: 'Trích dẫn nguồn chính thống, tránh khẳng định tuyệt đối.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/misinformation/'
    },
    {
      platform: 'all', category: 'misinformation', title: 'Thuyết âm mưu',
      pattern: 'thuyết âm mưu|sự thật bị giấu|chính phủ thao túng', pattern_type: 'regex', severity: 4, risk_action: 'warning',
      explanation: 'Lan truyền thuyết âm mưu chưa kiểm chứng.',
      safe_guidance: 'Đưa tin từ nguồn có căn cứ.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/misinformation/'
    },

    // ===== SPAM (mở rộng) =====
    {
      platform: 'all', category: 'spam', title: 'Nhồi hashtag',
      pattern: '#[a-zA-Z0-9_]{1,30}( #| #)', pattern_type: 'regex', severity: 3, risk_action: 'warning',
      explanation: 'Nhồi nhét hashtag liên tục bị coi là spam.',
      safe_guidance: 'Dùng hashtag tự nhiên, liên quan nội dung.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/spam-engagement-behavior'
    },
    {
      platform: 'all', category: 'spam', title: 'Tag bạn bè spam',
      pattern: 'tag bạn|nhắc bạn|@.+ @.+ @.+', pattern_type: 'regex', severity: 3, risk_action: 'warning',
      explanation: 'Tag/chỉ định hàng loạt để kéo tương tác là hành vi spam.',
      safe_guidance: 'Tag đúng người liên quan nội dung.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/spam-engagement-behavior'
    },
    {
      platform: 'all', category: 'spam', title: 'Link rút gọn đáng ngờ',
      pattern: 'bit.ly|tinyurl|shorturl|utaken|ouo.io', pattern_type: 'regex', severity: 3, risk_action: 'warning',
      explanation: 'Dẫn link rút gọn ẩn ý đeo bám traffic ngoài nền tảng.',
      safe_guidance: 'Dùng link chính thức, minh bạch đích đến.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/spam-engagement-behavior'
    },
    {
      platform: 'all', category: 'spam', title: 'Kêu gọi like/sub vô điều kiện',
      pattern: 'like và sub|nhấn chuông|ủng hộ mình nhé', pattern_type: 'regex', severity: 2, risk_action: 'warning',
      explanation: 'CTA ép like/sub liên tục làm giảm chất lượng.',
      safe_guidance: 'Kêu gọi tự nhiên, dựa trên giá trị nội dung.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/spam-engagement-behavior'
    },

    // ===== AI / DEEPFAKE =====
    {
      platform: 'all', category: 'other', title: 'Deepfake người nổi tiếng',
      pattern: 'ai giả|deepfake|clone giọng|đổi mặt', pattern_type: 'regex', severity: 4, risk_action: 'needs_disclosure',
      explanation: 'Nội dung AI giả mạo khuôn mặt/giọng nói cần gắn nhãn rõ ràng.',
      safe_guidance: 'Bắt buộc disclosured nội dung do AI tạo/chỉnh sửa.',
      policy_url: 'https://support.tiktok.com/pt_BR/using-tiktok/creating-videos/ai-generated-content'
    },

    // ===== PLATFORM-SPECIFIC PACKS =====
    // TikTok-specific
    {
      platform: 'tiktok', category: 'spam', title: 'TikTok: ép follow để nhận',
      pattern: 'follow để nhận|follow mới nhắn|kết bạn zalo', pattern_type: 'regex', severity: 3, risk_action: 'warning',
      explanation: 'Trên TikTok, điều hướng ra ngoài/ép follow vi phạm spam.',
      safe_guidance: 'Giữ tương tác trong nền tảng.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/spam-engagement-behavior'
    },
    {
      platform: 'tiktok', category: 'regulated_goods', title: 'TikTok: thuốc giảm cân livestream',
      pattern: 'livestream bán thuốc|giảm cân trên tt', pattern_type: 'regex', severity: 4, risk_action: 'needs_disclosure',
      explanation: 'Livestream bán sản phẩm sức khỏe trên TikTok bị kiểm soát gắt.',
      safe_guidance: 'Có giấy phép, claim thận trọng.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/regulated-commercial-activities'
    },
    // Facebook/Instagram (Meta) specific
    {
      platform: 'facebook', category: 'finance', title: 'Meta: mời gọi đầu tư nhóm kín',
      pattern: 'nhóm kín đầu tư|tham gia quỹ|góp vốn lãi cao', pattern_type: 'regex', severity: 5, risk_action: 'prohibited',
      explanation: 'Mời góp vốn/đầu tư qua nhóm kín trên Meta là lừa đảo.',
      safe_guidance: 'Không mời góp vốn thiếu minh bạch.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/misrepresentation/'
    },
    {
      platform: 'instagram', category: 'adult', title: 'Instagram: quảng cáo làm đẹp phẫu thuật',
      pattern: 'nâng ngực|độn mông|thẩm mỹ giá rẻ', pattern_type: 'regex', severity: 3, risk_action: 'needs_disclosure',
      explanation: 'Quảng cáo phẫu thuật thẩm mỹ cần minh bạch rủi ro.',
      safe_guidance: 'Gắn nhãn nội dung y tế, nêu rủi ro.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/regulated-goods/'
    },

    // ===== TEENCODE / BIẾN THỂ =====
    {
      platform: 'all', category: 'scam', title: 'Teencode: cam kết lờ*i',
      pattern: 'cam kêt|cam ket loi nhuan|c4m k3t', pattern_type: 'regex', severity: 5, risk_action: 'prohibited',
      explanation: 'Biến thể teencode của cam kết lợi nhuận vẫn là scam.',
      safe_guidance: 'Không dùng teencode để né bộ lọc.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/misrepresentation/'
    },
    {
      platform: 'all', category: 'health', title: 'Teencode: giảm cân',
      pattern: 'g1am cân|giảm cân cap toc|giam can than toc', pattern_type: 'regex', severity: 4, risk_action: 'warning',
      explanation: 'Biến thể teencode của claim giảm cân vẫn bị quét.',
      safe_guidance: 'Tránh claim thần tốc dù viết thường/biến thể.',
      policy_url: 'https://transparency.meta.com/policies/community-standards/regulated-goods/'
    },

    // ===== BANNED / BLOCKED TERMS (từ bị nền tảng đích lọc) =====
    {
      platform: 'all', category: 'banned_term', title: 'Từ "quy định" bị một số sàn lọc',
      pattern: 'quy định', pattern_type: 'keyword', severity: 2, risk_action: 'warning',
      explanation: 'Một số nền tảng/thị trường (sàn TMĐT, form đăng bài) có bộ lọc từ cấm chặn từ "quy định", gây lỗi khi đăng dù nội dung hợp lệ.',
      safe_guidance: 'Đổi "Quy định đổi trả" thành "Lưu ý khi mua hàng" hoặc lược bỏ tiêu đề chính sách nếu nền tảng không cho phép.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/spam-engagement-behavior'
    },
    {
      platform: 'all', category: 'banned_term', title: 'Từ "chính sách" bị một số sàn lọc',
      pattern: 'chính sách', pattern_type: 'keyword', severity: 2, risk_action: 'warning',
      explanation: 'Một số form đăng bài marketplace gắn cờ từ "chính sách" (chính sách đổi trả/bảo hành) dù nội dung hợp lệ.',
      safe_guidance: 'Đổi "Chính sách đổi trả" thành "Điều kiện đổi trả" hoặc "Lưu ý mua hàng" nếu bị chặn.',
      policy_url: 'https://www.tiktok.com/community-guidelines/en/spam-engagement-behavior'
    }
  ];

  const checkStmt = db.prepare(`
    SELECT COUNT(*) as cnt FROM policy_rules
    WHERE platform = ? AND category = ? AND pattern = ?
  `);

  const stmt = db.prepare(`
    INSERT INTO policy_rules (
      id, platform, locale, category, title, pattern, pattern_type,
      severity, risk_action, explanation, safe_guidance, policy_url, policy_version, last_reviewed_at, source
    ) VALUES (
      :id, :platform, :locale, :category, :title, :pattern, :pattern_type,
      :severity, :risk_action, :explanation, :safe_guidance, :policy_url, :policy_version, :last_reviewed_at, :source
    )
  `);

  let inserted = 0;
  for (const rule of rules) {
    const exists = checkStmt.get(rule.platform, rule.category, rule.pattern).cnt > 0;
    if (exists) {
      continue;
    }
    stmt.run({
      id: crypto.randomUUID(),
      platform: rule.platform,
      locale: 'vi-VN',
      category: rule.category,
      title: rule.title,
      pattern: rule.pattern,
      pattern_type: rule.pattern_type,
      severity: rule.severity,
      risk_action: rule.risk_action,
      explanation: rule.explanation,
      safe_guidance: rule.safe_guidance,
      policy_url: rule.policy_url || null,
      policy_version: rule.policy_version || 'mvp-2026-07',
      last_reviewed_at: rule.last_reviewed_at || '2026-07-12',
      source: rule.policy_version ? 'policy-sources' : 'seed'
    });
  }

  console.log(`Seeded ${inserted} new policy rules (${rules.length} defined).`);
}
