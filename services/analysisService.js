import db from '../db/database.js';
import { normalizeText } from './textNormalizer.js';
import { scanRules } from './ruleEngine.js';
import { calculateRisk } from './riskScorer.js';
import { getActiveRules } from './policyPackService.js';
import { getRelevantPolicies } from './policyStore.js';
import crypto from 'crypto';

// Placeholder for geminiService, which will be integrated in Step 6
let geminiService = null;

export async function runAnalysis(text, platforms, contentType, options) {
  const { isBrandedContent, isAiGenerated } = options;

  // 1. Text Normalization
  const { normalizedText, mapIndex } = normalizeText(text);

  // 2. Rule Engine scanning (Offline matching)
  const ruleFindings = scanRules(text, normalizedText, mapIndex, platforms);

  // 3. AI Hybrid Integration (conditional check based on environmental key availability)
  let engineMode = 'rule_only';
  let aiFindings = [];
  let safeRewrite = null;
  let requiredChecks = [];
  let modelName = null;
  let aiAdjustment = 0;

  // Default checklist for all scans
  if (isAiGenerated && platforms.includes('tiktok')) {
    requiredChecks.push('Gắn nhãn nội dung do AI tạo trên TikTok.');
  }
  if (isBrandedContent) {
    requiredChecks.push('Khai báo nội dung quảng cáo/tài trợ khi đăng bài.');
  }

  // Retrieve relevant official policy excerpts to ground the analysis
  const seedCategories = [...new Set(ruleFindings.map(f => f.category))];
  const policyReferences = getRelevantPolicies(platforms, seedCategories, text, 5);

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && geminiService) {
    try {
      const aiResult = await geminiService.analyzeContext(text, platforms, contentType, options, policyReferences);
      if (aiResult) {
        engineMode = 'hybrid';
        modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
        aiAdjustment = aiResult.risk_adjustment || 0;
        
        // Populate safe rewrite
        if (aiResult.safe_rewrite) {
          safeRewrite = {
            text: aiResult.safe_rewrite,
            notes: aiResult.safe_rewrite_notes || []
          };
        }
        
        // Add AI required checks
        if (aiResult.required_checks && Array.isArray(aiResult.required_checks)) {
          requiredChecks = [...new Set([...requiredChecks, ...aiResult.required_checks])];
        }
        
        // Extract AI findings (if any) and tag source as 'ai'
        if (aiResult.findings && Array.isArray(aiResult.findings)) {
          for (const af of aiResult.findings) {
            // Find coordinates of AI matched text if possible
            let startIdx = null;
            let endIdx = null;
            if (af.quoted_text) {
              const pos = text.indexOf(af.quoted_text);
              if (pos !== -1) {
                startIdx = pos;
                endIdx = pos + af.quoted_text.length;
              }
            }

            const platformAssessments = platforms.map(p => ({
              platform: p,
              decision: af.decision || 'warning',
              reason: af.reason || 'AI phát hiện rủi ro về ngữ cảnh'
            }));

            aiFindings.push({
              id: crypto.randomUUID(),
              source: 'ai',
              rule_id: null,
              category: af.category || 'other',
              severity: af.severity || 3,
              confidence: af.confidence || 0.8,
              decision: af.decision || 'warning',
              reason: af.reason || 'AI phát hiện rủi ro về ngữ cảnh',
              matched_text: af.quoted_text || null,
              start_index: startIdx,
              end_index: endIdx,
              platform_assessments_json: JSON.stringify(platformAssessments),
              suggestion: af.suggestion || ''
            });
          }
        }
      }
    } catch (err) {
      console.error('Gemini context analysis failed, falling back to rule-only:', err.message);
    }
  }

  // Combine findings
  const mergedFindings = [...ruleFindings, ...aiFindings];

  // 4. Calculate Risk
  const riskResult = calculateRisk(mergedFindings, aiAdjustment, isBrandedContent, isAiGenerated);

  // 5. Store Scan to DB in a Transaction
  const scanId = crypto.randomUUID();
  
  db.transaction(() => {
    // Insert scan
    const insertScan = db.prepare(`
      INSERT INTO scans (
        id, input_text, normalized_text, content_type, 
        platforms_json, overall_score, risk_level, engine_mode, 
        rule_version, model_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    insertScan.run(
      scanId,
      text,
      normalizedText,
      contentType,
      JSON.stringify(platforms),
      riskResult.score,
      riskResult.level,
      engineMode,
      'mvp-2026-07',
      modelName
    );

    // Insert findings
    const insertFinding = db.prepare(`
      INSERT INTO findings (
        id, scan_id, source, rule_id, category, severity, 
        confidence, decision, reason, matched_text, 
        start_index, end_index, platform_assessments_json, suggestion
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const f of mergedFindings) {
      insertFinding.run(
        f.id,
        scanId,
        f.source,
        f.rule_id,
        f.category,
        f.severity,
        f.confidence,
        f.decision,
        f.reason,
        f.matched_text,
        f.start_index,
        f.end_index,
        f.platform_assessments_json,
        f.suggestion
      );
    }
  })();

  // 6. Return response contract
  return {
    scanId,
    engineMode,
    risk: {
      score: riskResult.score,
      level: riskResult.level,
      hardBlock: riskResult.hardBlock,
      summary: riskResult.summary
    },
    findings: mergedFindings.map(f => ({
      source: f.source,
      category: f.category,
      severity: f.severity,
      matchedText: f.matched_text,
      startIndex: f.start_index,
      endIndex: f.end_index,
      platformAssessments: JSON.parse(f.platform_assessments_json),
      suggestion: f.suggestion
    })),
    safeRewrite,
    requiredChecks,
    policyReferences,
    limitations: 'Đây là đánh giá hỗ trợ dựa trên quy tắc và trích dẫn chính sách chính thức, không phải quyết định của nền tảng.'
  };
}

// Method to set Gemini service later in Step 6
export function registerGeminiService(service) {
  geminiService = service;
}
