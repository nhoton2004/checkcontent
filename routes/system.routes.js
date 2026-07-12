import express from 'express';
import { getPolicyPackMetadata } from '../services/policyPackService.js';
import { GoogleGenAI } from '@google/genai';
import rateLimit from 'express-rate-limit';

const router = express.Router();

// Specific rate limit for connection tests (5 requests per 15 minutes)
const testConnectionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    error: 'TOO_MANY_REQUESTS',
    message: 'Bạn đã thử kiểm tra kết nối quá nhiều lần. Vui lòng thử lại sau 15 phút.'
  }
});

// GET /api/system/status - Returns configuration and health status of the app
router.get('/status', (req, res, next) => {
  try {
    const hasApiKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '';
    const hasAdminToken = !!process.env.RULES_ADMIN_TOKEN && process.env.RULES_ADMIN_TOKEN.trim() !== '';
    const rulePack = getPolicyPackMetadata();

    return res.json({
      gemini: {
        configured: hasApiKey,
        reachable: hasApiKey, // placeholder or dynamically validated
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        lastCheckedAt: new Date().toISOString()
      },
      engineDefault: hasApiKey ? 'hybrid' : 'rule_only',
      rulePack,
      rulesAdminEnabled: hasAdminToken
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/system/test-gemini - Verifies LLM API key and connection directly
router.post('/test-gemini', testConnectionLimiter, async (req, res, next) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.trim() === '') {
      return res.json({
        reachable: false,
        message: 'Chưa cấu hình API Key trong biến môi trường hệ thống (.env).'
      });
    }

    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const ai = new GoogleGenAI({ apiKey });

    // Run a quick validation request
    const response = await ai.models.generateContent({
      model: modelName,
      contents: 'Ping',
      config: {
        maxOutputTokens: 5
      }
    });

    if (response && response.text) {
      return res.json({
        reachable: true,
        message: 'Kết nối tới Gemini API thành công!',
        details: `Phản hồi: "${response.text.trim()}"`
      });
    } else {
      return res.json({
        reachable: false,
        message: 'Không nhận được phản hồi hợp lệ từ Gemini API.'
      });
    }
  } catch (err) {
    return res.json({
      reachable: false,
      message: `Kết nối thất bại: ${err.message}`
    });
  }
});

export default router;
