import { GoogleGenAI } from '@google/genai';
import { geminiResponseSchema } from '../validators/geminiResponse.schema.js';
import { registerGeminiService } from './analysisService.js';
import dotenv from 'dotenv';

dotenv.config();

// JSON Schema for Gemini Structured Outputs
const responseSchema = {
  type: 'OBJECT',
  properties: {
    risk_adjustment: {
      type: 'INTEGER',
      description: 'Số điểm điều chỉnh rủi ro từ -10 (giảm rủi ro) đến 15 (tăng rủi ro) dựa trên ý định và hàm ý của ngữ cảnh.'
    },
    findings: {
      type: 'ARRAY',
      description: 'Danh sách các lỗi rủi ro đặc thù về ngữ cảnh (ví dụ: claim thổi phồng, cam kết hiệu quả, dụ dỗ đầu tư sinh lời).',
      items: {
        type: 'OBJECT',
        properties: {
          category: {
            type: 'STRING',
            enum: ['scam', 'health', 'finance', 'regulated_goods', 'adult', 'toxic', 'misinformation', 'spam', 'other'],
            description: 'Nhóm chính sách vi phạm.'
          },
          severity: {
            type: 'INTEGER',
            description: 'Độ nghiêm trọng từ 1 (thấp nhất) đến 5 (cao nhất).'
          },
          decision: {
            type: 'STRING',
            enum: ['warning', 'needs_disclosure', 'restricted', 'prohibited'],
            description: 'Đề xuất xử lý: cảnh báo (warning), cần nhãn thông tin (needs_disclosure), hạn chế phân phối (restricted), cấm đăng (prohibited).'
          },
          quoted_text: {
            type: 'STRING',
            description: 'Đoạn trích chính xác trong nội dung gây ra rủi ro này.'
          },
          reason: {
            type: 'STRING',
            description: 'Giải thích tại sao đoạn này rủi ro theo chính sách platform.'
          },
          suggestion: {
            type: 'STRING',
            description: 'Đề xuất sửa cụ thể cho đoạn trích này.'
          }
        },
        required: ['category', 'severity', 'decision', 'reason']
      }
    },
    safe_rewrite: {
      type: 'STRING',
      description: 'Bản viết lại toàn bộ nội dung (caption/script) an toàn hơn, loại bỏ phóng đại/cam kết nhưng giữ nguyên ý nghĩa cốt lõi. Không dùng ký tự lạ hay viết sai chính tả để lách.'
    },
    safe_rewrite_notes: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      description: 'Giải thích lý do viết lại hoặc các từ đã lược bỏ/chỉnh sửa.'
    },
    required_checks: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      description: 'Các checklist khuyên người dùng kiểm tra trước khi đăng (ví dụ: cung cấp nguồn khoa học, khai báo AI).'
    }
  },
  required: ['risk_adjustment', 'findings']
};

export async function analyzeContext(text, platforms, contentType, options, policyReferences = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return null; // Fallback to rule-only mode transparently
  }

  const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const timeoutMs = parseInt(process.env.GEMINI_TIMEOUT_MS, 10) || 12000;

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
Bạn là Content Policy Risk Analyzer, chuyên gia kiểm duyệt nội dung trên các nền tảng TikTok, Facebook, Instagram.

Nhiệm vụ: Phân tích nội dung văn bản dưới đây để phát hiện các rủi ro chính sách về ngữ cảnh, ý đồ hoặc các phát ngôn phóng đại.

Thông tin bài đăng:
- Nội dung gốc cần quét: "${text}"
- Nền tảng: ${platforms.join(', ')}
- Loại nội dung: ${contentType}
- Có tài trợ/branded content: ${options.isBrandedContent ? 'Có' : 'Không'}
- Được tạo hoàn toàn bằng AI: ${options.isAiGenerated ? 'Có' : 'Không'}

   Nguyên tắc phân tích:
  1. Không khẳng định chắc chắn nền tảng sẽ khóa bài.
  2. Không gợi ý sử dụng teencode, ký tự đặc biệt, viết sai chính tả, chèn dấu chấm/khoảng trắng để né kiểm duyệt (bypass).
  3. Đề xuất safe_rewrite trung thực, tuân thủ chính sách nhưng vẫn giữ được thông điệp cốt lõi của người viết.
  4. Đánh giá rủi ro dựa trên ngữ cảnh thực tế của câu chữ chứ không chỉ dựa vào sự xuất hiện của từ khóa độc lập.

  Dưới đây là các trích dẫn CHÍNH SÁCH CHÍNH THỨC liên quan đã được truy xuất từ tài liệu của nền tảng (dùng làm căn cứ phân tích, không tự bịa thêm):
  ${policyReferences.length ? policyReferences.map((p, i) => `[${i + 1}] (${p.platform}/${p.category}) ${p.title}: ${p.excerpt}`).join('\n  ') : '(không có trích dẫn nào được truy xuất)'}
 `;

  // Wrap SDK generateContent in a timeout Promise
  const apiCallPromise = ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: responseSchema,
      temperature: 0.1 // Keep output deterministic
    }
  });

  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error(`Gemini API call timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    const response = await Promise.race([apiCallPromise, timeoutPromise]);
    const responseText = response.text;
    
    if (!responseText) {
      throw new Error('Gemini returned an empty response');
    }

    const parsedJson = JSON.parse(responseText);
    
    // Validate response structure using Zod
    const validation = geminiResponseSchema.safeParse(parsedJson);
    if (!validation.success) {
      console.error('Gemini response failed Zod schema validation:', validation.error.message);
      return null; // Graceful fallback
    }

    return validation.data;
  } catch (err) {
    console.error('Gemini Service Error:', err.message);
    return null; // Fallback to rule-only mode
  }
}

// Self-register with analysisService
registerGeminiService({ analyzeContext });
