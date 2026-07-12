import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// GET /api/history - List recent scans
router.get('/', (req, res, next) => {
  try {
    const stmt = db.prepare(`
      SELECT s.*, 
             (SELECT COUNT(*) FROM findings f WHERE f.scan_id = s.id) as findings_count,
             uf.publish_status, uf.note as feedback_note
      FROM scans s
      LEFT JOIN user_feedback uf ON uf.scan_id = s.id
      ORDER BY s.created_at DESC
      LIMIT 100
    `);
    const history = stmt.all();
    
    const parsedHistory = history.map(row => ({
      ...row,
      platforms: JSON.parse(row.platforms_json),
      platforms_json: undefined
    }));

    return res.json(parsedHistory);
  } catch (err) {
    next(err);
  }
});

// GET /api/history/:id - Get specific scan details
router.get('/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    
    const scan = db.prepare('SELECT * FROM scans WHERE id = ?').get(id);
    if (!scan) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Không tìm thấy kết quả quét' });
    }

    const findings = db.prepare('SELECT * FROM findings WHERE scan_id = ?').all(id);
    const feedback = db.prepare('SELECT * FROM user_feedback WHERE scan_id = ?').get(id);

    const result = {
      scanId: scan.id,
      inputText: scan.input_text,
      normalizedText: scan.normalized_text,
      contentType: scan.content_type,
      platforms: JSON.parse(scan.platforms_json),
      risk: {
        score: scan.overall_score,
        level: scan.risk_level,
        hardBlock: scan.overall_score === 100 && scan.risk_level === 'CRITICAL'
      },
      engineMode: scan.engine_mode,
      ruleVersion: scan.rule_version,
      modelName: scan.model_name,
      createdAt: scan.created_at,
      findings: findings.map(f => ({
        source: f.source,
        category: f.category,
        severity: f.severity,
        matchedText: f.matched_text,
        startIndex: f.start_index,
        endIndex: f.end_index,
        platformAssessments: JSON.parse(f.platform_assessments_json),
        suggestion: f.suggestion
      })),
      feedback: feedback ? {
        publishStatus: feedback.publish_status,
        platform: feedback.platform,
        note: feedback.note,
        submittedAt: feedback.submitted_at
      } : null
    };

    return res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
