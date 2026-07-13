import { seedRules } from './seedRules.js';

export function runMigrations(db) {
  // Ensure the migrations table exists
  db.prepare(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  const migrations = [
    {
      version: 1,
      name: 'initial_schema',
      up: (db) => {
        db.prepare(`
          CREATE TABLE IF NOT EXISTS policy_rules (
            id TEXT PRIMARY KEY,
            platform TEXT NOT NULL DEFAULT 'all',
            locale TEXT NOT NULL DEFAULT 'vi-VN',
            category TEXT NOT NULL,
            title TEXT NOT NULL,
            pattern TEXT NOT NULL,
            pattern_type TEXT NOT NULL CHECK(pattern_type IN ('keyword', 'regex', 'phrase')),
            severity INTEGER NOT NULL CHECK(severity BETWEEN 1 AND 5),
            risk_action TEXT NOT NULL CHECK(risk_action IN ('warning', 'needs_disclosure', 'restricted', 'prohibited')),
            explanation TEXT NOT NULL,
            safe_guidance TEXT,
            policy_url TEXT,
            policy_version TEXT NOT NULL DEFAULT 'mvp-2026-07',
            last_reviewed_at TEXT,
            enabled INTEGER NOT NULL DEFAULT 1,
            source TEXT NOT NULL DEFAULT 'seed',
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
          )
        `).run();

        db.prepare(`
          CREATE TABLE IF NOT EXISTS scans (
            id TEXT PRIMARY KEY,
            input_text TEXT NOT NULL,
            normalized_text TEXT NOT NULL,
            content_type TEXT NOT NULL DEFAULT 'caption',
            platforms_json TEXT NOT NULL,
            overall_score INTEGER NOT NULL,
            risk_level TEXT NOT NULL,
            engine_mode TEXT NOT NULL CHECK(engine_mode IN ('rule_only', 'hybrid')),
            rule_version TEXT NOT NULL,
            model_name TEXT,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
          )
        `).run();

        db.prepare(`
          CREATE TABLE IF NOT EXISTS findings (
            id TEXT PRIMARY KEY,
            scan_id TEXT NOT NULL,
            source TEXT NOT NULL CHECK(source IN ('rule', 'ai', 'merged')),
            rule_id TEXT,
            category TEXT NOT NULL,
            severity INTEGER NOT NULL CHECK(severity BETWEEN 1 AND 5),
            confidence REAL CHECK(confidence IS NULL OR confidence BETWEEN 0 AND 1),
            decision TEXT NOT NULL CHECK(decision IN ('warning', 'needs_disclosure', 'restricted', 'prohibited')),
            reason TEXT NOT NULL,
            matched_text TEXT,
            start_index INTEGER,
            end_index INTEGER,
            platform_assessments_json TEXT NOT NULL,
            suggestion TEXT,
            FOREIGN KEY(scan_id) REFERENCES scans(id) ON DELETE CASCADE
          )
        `).run();

        db.prepare(`
          CREATE TABLE IF NOT EXISTS user_feedback (
            id TEXT PRIMARY KEY,
            scan_id TEXT NOT NULL,
            publish_status TEXT NOT NULL CHECK(publish_status IN ('not_published', 'published_ok', 'limited', 'removed', 'unknown')),
            platform TEXT,
            note TEXT,
            submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(scan_id) REFERENCES scans(id) ON DELETE CASCADE
          )
        `).run();

        // Seed initial rules
        seedRules(db);
      }
    },
    {
      version: 2,
      name: 'add_indexes',
      up: (db) => {
        db.prepare(`
          CREATE INDEX IF NOT EXISTS idx_policy_rules_lookup
          ON policy_rules (enabled, platform, locale, category)
        `).run();

        db.prepare(`
          CREATE INDEX IF NOT EXISTS idx_findings_scan_id
          ON findings (scan_id)
        `).run();

        db.prepare(`
          CREATE INDEX IF NOT EXISTS idx_feedback_scan_id
          ON user_feedback (scan_id)
        `).run();

        db.prepare(`
          CREATE INDEX IF NOT EXISTS idx_scans_created_at
          ON scans (created_at DESC)
        `).run();
      }
    },
    {
      version: 3,
      name: 'policy_documents',
      up: (db) => {
        db.prepare(`
          CREATE TABLE IF NOT EXISTS policy_documents (
            id TEXT PRIMARY KEY,
            platform TEXT NOT NULL DEFAULT 'all',
            category TEXT NOT NULL,
            locale TEXT NOT NULL DEFAULT 'en',
            title TEXT NOT NULL,
            source_url TEXT,
            chunk_index INTEGER NOT NULL DEFAULT 0,
            content TEXT NOT NULL,
            fetched_at TEXT,
            ingested_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
          )
        `).run();

        db.prepare(`
          CREATE INDEX IF NOT EXISTS idx_policy_docs_lookup
          ON policy_documents (platform, category)
        `).run();

        db.prepare(`
          CREATE INDEX IF NOT EXISTS idx_policy_docs_content
          ON policy_documents (category)
        `).run();
      }
    }
  ];

  // Retrieve applied migrations
  const stmt = db.prepare('SELECT version FROM schema_migrations');
  const appliedVersions = new Set(stmt.all().map(row => row.version));

  for (const migration of migrations) {
    if (!appliedVersions.has(migration.version)) {
      console.log(`Applying migration v${migration.version}: ${migration.name}...`);
      db.transaction(() => {
        migration.up(db);
        db.prepare('INSERT INTO schema_migrations (version, name) VALUES (?, ?)')
          .run(migration.version, migration.name);
      })();
      console.log(`Migration v${migration.version} applied successfully.`);
    }
  }
}
