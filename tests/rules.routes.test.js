import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import fs from 'fs';

// Set unique test DB path
process.env.DATABASE_PATH = './data/test_rules.db';

import app from '../server.js';
import db from '../db/database.js';

describe('Rules Administration Security', () => {
  beforeAll(() => {
    // DO NOT clear all rules here to avoid database mutation collisions with analyze integration tests
  });

  afterAll(() => {
    db.close();
    try {
      if (fs.existsSync('./data/test_rules.db')) fs.unlinkSync('./data/test_rules.db');
      if (fs.existsSync('./data/test_rules.db-shm')) fs.unlinkSync('./data/test_rules.db-shm');
      if (fs.existsSync('./data/test_rules.db-wal')) fs.unlinkSync('./data/test_rules.db-wal');
    } catch (e) {
      console.warn('Failed to cleanup test_rules db files:', e.message);
    }
  });

  it('POST /api/rules should return 503 if RULES_ADMIN_TOKEN is empty/unset', async () => {
    process.env.RULES_ADMIN_TOKEN = ''; // unset token
    
    const res = await request(app)
      .post('/api/rules')
      .send({
        platform: 'all',
        category: 'scam',
        title: 'Bait',
        pattern: 'click here',
        pattern_type: 'keyword',
        severity: 3,
        risk_action: 'warning'
      });

    expect(res.status).toBe(503);
    expect(res.body.error).toBe('RULES_ADMIN_DISABLED');
  });

  it('POST /api/rules should return 401 if header x-admin-token is missing', async () => {
    process.env.RULES_ADMIN_TOKEN = 'secret-admin-token';
    
    const res = await request(app)
      .post('/api/rules')
      .send({
        platform: 'all',
        category: 'scam',
        title: 'Bait',
        pattern: 'click here',
        pattern_type: 'keyword',
        severity: 3,
        risk_action: 'warning'
      });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('UNAUTHORIZED');
  });

  it('POST /api/rules should return 403 if header x-admin-token is incorrect', async () => {
    process.env.RULES_ADMIN_TOKEN = 'secret-admin-token';
    
    const res = await request(app)
      .post('/api/rules')
      .set('x-admin-token', 'wrong-token')
      .send({
        platform: 'all',
        category: 'scam',
        title: 'Bait',
        pattern: 'click here',
        pattern_type: 'keyword',
        severity: 3,
        risk_action: 'warning'
      });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('FORBIDDEN');
  });

  it('POST /api/rules should reject custom regex rule creation with 422', async () => {
    process.env.RULES_ADMIN_TOKEN = 'secret-admin-token';
    
    const res = await request(app)
      .post('/api/rules')
      .set('x-admin-token', 'secret-admin-token')
      .send({
        platform: 'all',
        category: 'scam',
        title: 'Bait Regex',
        pattern: '(a+)+',
        pattern_type: 'regex',
        severity: 3,
        risk_action: 'warning'
      });

    expect(res.status).toBe(422);
    expect(res.body.error).toBe('CUSTOM_REGEX_DISABLED');
  });

  it('POST /api/rules should successfully create a keyword rule with valid token', async () => {
    process.env.RULES_ADMIN_TOKEN = 'secret-admin-token';
    
    const res = await request(app)
      .post('/api/rules')
      .set('x-admin-token', 'secret-admin-token')
      .send({
        platform: 'all',
        category: 'scam',
        title: 'Valid Custom Rule',
        pattern: 'custom word',
        pattern_type: 'keyword',
        severity: 4,
        risk_action: 'warning',
        explanation: 'Custom word explanation'
      });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.pattern).toBe('custom word');
    expect(res.body.source).toBe('custom');
  });
});
