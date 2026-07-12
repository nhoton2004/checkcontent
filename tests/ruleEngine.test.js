import { describe, it, expect, beforeAll } from 'vitest';
// Set database path to memory before importing database or normalizer
process.env.DATABASE_PATH = ':memory:';

import db from '../db/database.js';
import { normalizeText } from '../services/textNormalizer.js';
import { scanRules } from '../services/ruleEngine.js';

describe('Rule Engine', () => {
  beforeAll(() => {
    // Clear all existing rules first to ensure test isolation
    db.prepare('DELETE FROM policy_rules').run();

    // Insert test rules
    const stmt = db.prepare(`
      INSERT INTO policy_rules (
        id, platform, locale, category, title, pattern, pattern_type, 
        severity, risk_action, explanation, safe_guidance, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run('test-rule-1', 'tiktok', 'vi-VN', 'health', 'Test Vape', 'vape pod', 'phrase', 4, 'warning', 'No vape allowed', 'Avoid vape', 'custom');
    stmt.run('test-rule-2', 'all', 'vi-VN', 'scam', 'Cam ket', 'cam ket', 'keyword', 5, 'prohibited', 'No false promises', 'Avoid cam ket', 'custom');
  });

  it('should match keywords/phrases only with proper word boundaries', () => {
    const text1 = 'Bán vape pod chất lượng';
    const { normalizedText, mapIndex } = normalizeText(text1);
    const findings1 = scanRules(text1, normalizedText, mapIndex, ['tiktok']);

    expect(findings1.length).toBe(1);
    expect(findings1[0].category).toBe('health');
    expect(findings1[0].matched_text).toBe('vape pod');

    // Should not match partial words
    const text2 = 'Bán vape podland';
    const norm2 = normalizeText(text2);
    const findings2 = scanRules(text2, norm2.normalizedText, norm2.mapIndex, ['tiktok']);
    expect(findings2.length).toBe(0);
  });

  it('should match multiple rules and apply correct platform assessments', () => {
    const text = 'Cam ket khong ban vape pod';
    const { normalizedText, mapIndex } = normalizeText(text);
    const findings = scanRules(text, normalizedText, mapIndex, ['tiktok', 'facebook']);

    // Should match both "cam ket" (test-rule-2) and "vape pod" (test-rule-1)
    expect(findings.length).toBe(2);

    const camKetFinding = findings.find(f => f.rule_id === 'test-rule-2');
    const vapeFinding = findings.find(f => f.rule_id === 'test-rule-1');

    expect(camKetFinding).toBeDefined();
    expect(vapeFinding).toBeDefined();

    // Vape rule is only on TikTok, so platformAssessments should only contain TikTok
    const vapeAssessments = JSON.parse(vapeFinding.platform_assessments_json);
    expect(vapeAssessments.length).toBe(1);
    expect(vapeAssessments[0].platform).toBe('tiktok');

    // Cam ket rule is for all platforms, so platformAssessments should contain both selected platforms
    const camKetAssessments = JSON.parse(camKetFinding.platform_assessments_json);
    expect(camKetAssessments.length).toBe(2);
    expect(camKetAssessments.map(a => a.platform)).toContain('tiktok');
    expect(camKetAssessments.map(a => a.platform)).toContain('facebook');
  });
});
