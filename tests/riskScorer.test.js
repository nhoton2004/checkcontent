import { describe, it, expect } from 'vitest';
import { calculateRisk } from '../services/riskScorer.js';

describe('Risk Scorer', () => {
  it('should trigger hard block when there is a prohibited rule finding', () => {
    const findings = [
      { source: 'rule', category: 'health', severity: 5, decision: 'prohibited' },
      { source: 'rule', category: 'spam', severity: 2, decision: 'warning' }
    ];

    const result = calculateRisk(findings);
    expect(result.hardBlock).toBe(true);
    expect(result.score).toBe(100);
    expect(result.level).toBe('CRITICAL');
    expect(result.summary).toContain('KHÓA ĐĂNG');
    expect(result.summary).toContain('health');
  });

  it('should calculate base score correctly without penalties or AI adjustment', () => {
    // S_max = 4
    // N_high = 1 (severity >= 4)
    // N_medium = 1 (severity === 3)
    // BaseScore = 20 * 4 + 10 * 1 + 4 * 1 = 94
    const findings = [
      { source: 'rule', category: 'spam', severity: 3, decision: 'warning' },
      { source: 'rule', category: 'toxic', severity: 4, decision: 'warning' }
    ];

    const result = calculateRisk(findings, 0, false, false);
    expect(result.hardBlock).toBe(false);
    expect(result.score).toBe(94);
    expect(result.level).toBe('HIGH');
  });

  it('should add context penalty for health/finance + scam/regulated rules combination', () => {
    // S_max = 3
    // N_high = 0
    // N_medium = 2
    // base = 20 * 3 + 10 * 0 + 4 * 2 = 68
    // penalty (health + scam) = +15
    // total = 83
    const findings = [
      { source: 'rule', category: 'health', severity: 3, decision: 'warning' },
      { source: 'rule', category: 'scam', severity: 3, decision: 'warning' }
    ];

    const result = calculateRisk(findings, 0, false, false);
    expect(result.score).toBe(83);
    expect(result.level).toBe('HIGH');
  });

  it('should apply sponsored context penalty', () => {
    // S_max = 3, N_medium = 1 -> base = 64
    // penalty (health + sponsored) = +10
    // total = 74
    const findings = [
      { source: 'rule', category: 'health', severity: 3, decision: 'warning' }
    ];

    const result = calculateRisk(findings, 0, true, false);
    expect(result.score).toBe(74);
  });

  it('should clamp AI adjustment between -10 and +15', () => {
    const findings = [
      { source: 'rule', category: 'spam', severity: 3, decision: 'warning' }
    ]; // base = 20 * 3 + 4 * 1 = 64

    // Under-clamp: AI tries to deduct -50
    const result1 = calculateRisk(findings, -50, false, false);
    expect(result1.score).toBe(54); // Clamped deduction is -10 -> 64 - 10 = 54

    // Over-clamp: AI tries to add +100
    const result2 = calculateRisk(findings, 100, false, false);
    expect(result2.score).toBe(79); // Clamped addition is +15 -> 64 + 15 = 79
  });

  it('should clamp overall score between 0 and 100', () => {
    const findings = []; // base = 0
    const result1 = calculateRisk(findings, -10, false, false);
    expect(result1.score).toBe(0); // Clamped to 0

    const highFindings = [
      { source: 'rule', category: 'health', severity: 5, decision: 'warning' },
      { source: 'rule', category: 'scam', severity: 5, decision: 'warning' },
      { source: 'rule', category: 'finance', severity: 5, decision: 'warning' }
    ]; // base = 20 * 5 + 10 * 3 = 130
    const result2 = calculateRisk(highFindings, 15, false, false);
    expect(result2.score).toBe(100); // Clamped to 100
  });
});
