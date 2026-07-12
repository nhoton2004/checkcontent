import crypto from 'crypto';

export function seedRules(db) {
  // Check if rules already exist
  const count = db.prepare('SELECT COUNT(*) as cnt FROM policy_rules').get().cnt;
  if (count > 0) {
    return;
  }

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
    }
  ];

  const stmt = db.prepare(`
    INSERT INTO policy_rules (
      id, platform, locale, category, title, pattern, pattern_type,
      severity, risk_action, explanation, safe_guidance, policy_url, policy_version, last_reviewed_at, source
    ) VALUES (
      :id, :platform, :locale, :category, :title, :pattern, :pattern_type,
      :severity, :risk_action, :explanation, :safe_guidance, :policy_url, :policy_version, :last_reviewed_at, :source
    )
  `);

  for (const rule of rules) {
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

  console.log(`Seeded ${rules.length} policy rules.`);
}
