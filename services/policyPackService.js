import db from '../db/database.js';

export function getActiveRules(platforms = ['all'], locale = 'vi-VN') {
  // If platforms includes 'all', or is empty, we query rules with platform='all'.
  // Otherwise, we build a query for the selected platforms or 'all'.
  const platformList = [...new Set(['all', ...platforms])];
  
  // Construct parameters list like (?, ?, ?)
  const placeholders = platformList.map(() => '?').join(', ');
  
  const query = `
    SELECT * FROM policy_rules 
    WHERE enabled = 1 
      AND locale = ?
      AND platform IN (${placeholders})
  `;
  
  const stmt = db.prepare(query);
  const rules = stmt.all(locale, ...platformList);
  return rules;
}

export function getPolicyPackMetadata() {
  const countStmt = db.prepare('SELECT COUNT(*) as count FROM policy_rules WHERE enabled = 1');
  const count = countStmt.get().count;
  
  return {
    version: 'mvp-2026-07',
    activeRuleCount: count,
    lastReviewedAt: '2026-07-12T04:52:00.000Z'
  };
}
