import express from 'express';
import db from '../db/database.js';
import crypto from 'crypto';

const router = express.Router();

// POST /api/feedback - Save publish outcome and user notes
router.post('/', (req, res, next) => {
  try {
    const { scanId, publishStatus, platform, note } = req.body;

    if (!scanId || !publishStatus) {
      return res.status(400).json({
        error: 'MISSING_FIELDS',
        message: 'Thiếu scanId hoặc trạng thái xuất bản'
      });
    }

    if (!['not_published', 'published_ok', 'limited', 'removed', 'unknown'].includes(publishStatus)) {
      return res.status(400).json({
        error: 'INVALID_STATUS',
        message: 'Trạng thái xuất bản không hợp lệ'
      });
    }

    // Verify scanId exists in the database
    const scan = db.prepare('SELECT id FROM scans WHERE id = ?').get(scanId);
    if (!scan) {
      return res.status(404).json({
        error: 'SCAN_NOT_FOUND',
        message: 'Không tìm thấy kết quả quét ứng với scanId này'
      });
    }

    // Upsert feedback
    const existingFeedback = db.prepare('SELECT id FROM user_feedback WHERE scan_id = ?').get(scanId);
    
    if (existingFeedback) {
      const updateStmt = db.prepare(`
        UPDATE user_feedback 
        SET publish_status = ?, platform = ?, note = ?, submitted_at = CURRENT_TIMESTAMP
        WHERE scan_id = ?
      `);
      updateStmt.run(publishStatus, platform || null, note || '', scanId);
    } else {
      const insertStmt = db.prepare(`
        INSERT INTO user_feedback (id, scan_id, publish_status, platform, note)
        VALUES (?, ?, ?, ?, ?)
      `);
      insertStmt.run(crypto.randomUUID(), scanId, publishStatus, platform || null, note || '');
    }

    const updatedFeedback = db.prepare('SELECT * FROM user_feedback WHERE scan_id = ?').get(scanId);
    return res.json({
      success: true,
      message: 'Lưu phản hồi thành công',
      feedback: updatedFeedback
    });
  } catch (err) {
    next(err);
  }
});

export default router;
