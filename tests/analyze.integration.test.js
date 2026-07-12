import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import fs from 'fs';

// Set unique test DB path and token before importing app
process.env.DATABASE_PATH = './data/test_analyze.db';
process.env.RULES_ADMIN_TOKEN = 'test-token';

import app from '../server.js';
import db from '../db/database.js';
import { seedRules } from '../db/seedRules.js';

describe('API Integration Tests (Offline Mode)', () => {
  let scanId;

  beforeAll(() => {
    // Ensure clean state
    db.prepare('DELETE FROM policy_rules').run();
    seedRules(db);
  });

  afterAll(() => {
    // Close database connection before unlinking files to avoid locking errors
    db.close();
    try {
      if (fs.existsSync('./data/test_analyze.db')) fs.unlinkSync('./data/test_analyze.db');
      if (fs.existsSync('./data/test_analyze.db-shm')) fs.unlinkSync('./data/test_analyze.db-shm');
      if (fs.existsSync('./data/test_analyze.db-wal')) fs.unlinkSync('./data/test_analyze.db-wal');
    } catch (e) {
      console.warn('Failed to cleanup test_analyze db files:', e.message);
    }
  });

  it('GET /api/system/status should return valid system metadata', async () => {
    const res = await request(app).get('/api/system/status');
    expect(res.status).toBe(200);
    expect(res.body.gemini).toBeDefined();
    expect(res.body.rulePack).toBeDefined();
    expect(res.body.rulesAdminEnabled).toBe(true);
  });

  it('POST /api/analyze should run rule matching and return findings', async () => {
    const payload = {
      text: 'Cam kết giảm cân cấp tốc trong 7 ngày, hiệu quả 100%!',
      platforms: ['tiktok', 'facebook'],
      contentType: 'caption',
      options: {
        isBrandedContent: true,
        isAiGenerated: false
      }
    };

    const res = await request(app)
      .post('/api/analyze')
      .send(payload);

    expect(res.status).toBe(200);
    expect(res.body.scanId).toBeDefined();
    expect(res.body.engineMode).toBe('rule_only');
    expect(res.body.risk).toBeDefined();
    expect(res.body.risk.score).toBeGreaterThan(0);
    expect(res.body.findings.length).toBeGreaterThan(0);
    expect(res.body.requiredChecks).toContain('Khai báo nội dung quảng cáo/tài trợ khi đăng bài.');
    
    // Save scan ID for history and feedback tests
    scanId = res.body.scanId;
  });

  it('GET /api/history should return scan logs', async () => {
    const res = await request(app).get('/api/history');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].id).toBe(scanId);
  });

  it('GET /api/history/:id should return scan details', async () => {
    const res = await request(app).get(`/api/history/${scanId}`);
    expect(res.status).toBe(200);
    expect(res.body.scanId).toBe(scanId);
    expect(res.body.findings.length).toBeGreaterThan(0);
  });

  it('POST /api/feedback should log publish feedback', async () => {
    const payload = {
      scanId,
      publishStatus: 'published_ok',
      platform: 'tiktok',
      note: 'Duyệt thành công không bị gỡ'
    };

    const res = await request(app)
      .post('/api/feedback')
      .send(payload);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.feedback.publish_status).toBe('published_ok');
  });

  it('POST /api/feedback with invalid scanId should return 404', async () => {
    const payload = {
      scanId: 'non-existent-uuid',
      publishStatus: 'published_ok'
    };

    const res = await request(app)
      .post('/api/feedback')
      .send(payload);

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('SCAN_NOT_FOUND');
  });
});
