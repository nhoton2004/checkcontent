import express from 'express';
import db from '../db/database.js';
import crypto from 'crypto';

const router = express.Router();

// Middleware checking token authorization
function checkAdminAuth(req, res, next) {
  const adminToken = process.env.RULES_ADMIN_TOKEN;
  
  if (!adminToken || adminToken.trim() === '') {
    return res.status(503).json({
      error: 'RULES_ADMIN_DISABLED',
      message: 'Tính năng chỉnh sửa quy định đã bị tắt trên máy chủ.'
    });
  }

  const clientToken = req.headers['x-admin-token'];
  if (!clientToken) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Yêu cầu token quản trị để thực hiện tác vụ này.'
    });
  }

  if (clientToken !== adminToken) {
    return res.status(403).json({
      error: 'FORBIDDEN',
      message: 'Token quản trị không chính xác.'
    });
  }

  next();
}

// GET /api/rules - Public rules list
router.get('/', (req, res, next) => {
  try {
    const rules = db.prepare('SELECT * FROM policy_rules ORDER BY created_at DESC').all();
    return res.json(rules);
  } catch (err) {
    next(err);
  }
});

// POST /api/rules - Create custom rule
router.post('/', checkAdminAuth, (req, res, next) => {
  try {
    const { platform, category, title, pattern, pattern_type, severity, risk_action, explanation, safe_guidance, policy_url } = req.body;

    // Validate fields
    if (!category || !title || !pattern || !pattern_type || !severity || !risk_action) {
      return res.status(400).json({ error: 'MISSING_FIELDS', message: 'Thiếu các thông tin bắt buộc' });
    }

    if (pattern.length > 300) {
      return res.status(400).json({ error: 'PATTERN_TOO_LONG', message: 'Pattern không được dài quá 300 ký tự' });
    }

    const sevVal = parseInt(severity, 10);
    if (isNaN(sevVal) || sevVal < 1 || sevVal > 5) {
      return res.status(400).json({ error: 'INVALID_SEVERITY', message: 'Severity phải từ 1 đến 5' });
    }

    if (!['warning', 'needs_disclosure', 'restricted', 'prohibited'].includes(risk_action)) {
      return res.status(400).json({ error: 'INVALID_ACTION', message: 'Hành động rủi ro không hợp lệ' });
    }

    // Enforce custom rule pattern type constraints (Disallow Regex)
    if (!['keyword', 'phrase'].includes(pattern_type)) {
      return res.status(422).json({
        error: 'CUSTOM_REGEX_DISABLED',
        message: 'Chỉ chấp nhận các kiểu quy định từ khóa (keyword) hoặc cụm từ (phrase). Custom regex bị cấm để ngừa lỗi bảo mật.'
      });
    }

    const id = crypto.randomUUID();
    const stmt = db.prepare(`
      INSERT INTO policy_rules (
        id, platform, locale, category, title, pattern, pattern_type,
        severity, risk_action, explanation, safe_guidance, policy_url, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'custom')
    `);

    stmt.run(
      id,
      platform || 'all',
      'vi-VN',
      category,
      title,
      pattern,
      pattern_type,
      sevVal,
      risk_action,
      explanation || '',
      safe_guidance || '',
      policy_url || ''
    );

    const newRule = db.prepare('SELECT * FROM policy_rules WHERE id = ?').get(id);
    return res.status(201).json(newRule);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/rules/:id - Delete rule
router.delete('/:id', checkAdminAuth, (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if exists
    const rule = db.prepare('SELECT * FROM policy_rules WHERE id = ?').get(id);
    if (!rule) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Không tìm thấy quy tắc' });
    }

    db.prepare('DELETE FROM policy_rules WHERE id = ?').run(id);
    return res.json({ success: true, message: 'Đã xóa quy tắc thành công' });
  } catch (err) {
    next(err);
  }
});

export default router;
