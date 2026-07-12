import express from 'express';
import { analyzeRequestSchema } from '../validators/analyze.schema.js';
import { runAnalysis } from '../services/analysisService.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    // Validate request body
    const validationResult = analyzeRequestSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'INVALID_PAYLOAD',
        message: 'Dữ liệu đầu vào không hợp lệ',
        details: validationResult.error.flatten()
      });
    }

    const { text, platforms, contentType, options } = validationResult.data;
    
    // Execute analysis
    const result = await runAnalysis(text, platforms, contentType, options);
    
    return res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
