import { getActiveRules } from './policyPackService.js';
import crypto from 'crypto';

const MAX_MATCHES_PER_RULE = 20;
const MAX_TOTAL_FINDINGS = 100;

/**
 * Checks if a match is bounded by word boundaries (spaces, punctuation, start/end of string).
 * Prevents false positives like matching "vape" in "vapeland".
 */
function isWordBounded(text, startIndex, matchLength) {
  const wordCharRegex = /[a-zA-Z0-9_À-ỹ]/;
  
  // Check character before
  if (startIndex > 0) {
    const charBefore = text[startIndex - 1];
    if (wordCharRegex.test(charBefore)) {
      return false;
    }
  }
  
  // Check character after
  const endIndex = startIndex + matchLength;
  if (endIndex < text.length) {
    const charAfter = text[endIndex];
    if (wordCharRegex.test(charAfter)) {
      return false;
    }
  }
  
  return true;
}

export function scanRules(originalText, normalizedText, mapIndex, selectedPlatforms = ['all']) {
  const activeRules = getActiveRules(selectedPlatforms);
  const findings = [];

  for (const rule of activeRules) {
    if (findings.length >= MAX_TOTAL_FINDINGS) {
      break;
    }

    let matches = [];
    const pattern = rule.pattern.toLowerCase();

    if (rule.pattern_type === 'keyword' || rule.pattern_type === 'phrase') {
      // Find all substring occurrences in normalizedText
      let pos = normalizedText.indexOf(pattern, 0);
      while (pos !== -1) {
        if (matches.length >= MAX_MATCHES_PER_RULE) {
          break;
        }

        // Validate word boundary for keyword/phrase
        if (isWordBounded(normalizedText, pos, pattern.length)) {
          matches.push({
            start: pos,
            length: pattern.length
          });
        }
        pos = normalizedText.indexOf(pattern, pos + 1);
      }
    } else if (rule.pattern_type === 'regex') {
      // Execute regex safely
      try {
        const regex = new RegExp(rule.pattern, 'giu');
        let match;
        while ((match = regex.exec(normalizedText)) !== null) {
          if (matches.length >= MAX_MATCHES_PER_RULE) {
            break;
          }
          
          matches.push({
            start: match.index,
            length: match[0].length
          });
          
          // Avoid infinite loop if regex is empty match
          if (match[0].length === 0) {
            regex.lastIndex++;
          }
        }
      } catch (err) {
        console.error(`Invalid seed regex pattern "${rule.pattern}":`, err.message);
      }
    }

    // Process all verified matches for the rule
    for (const match of matches) {
      if (findings.length >= MAX_TOTAL_FINDINGS) {
        break;
      }

      // Map indices back to original text coordinates
      let startIndex = null;
      let endIndex = null;
      let matchedText = null;

      if (mapIndex && mapIndex.length > 0) {
        const startMap = mapIndex[match.start];
        const endMap = mapIndex[match.start + match.length - 1];
        
        if (typeof startMap === 'number' && typeof endMap === 'number') {
          startIndex = startMap;
          endIndex = endMap + 1;
          matchedText = originalText.substring(startIndex, endIndex);
        }
      }

      // Map assessments per platform
      // Filter platforms to only those selected in scan (or default 'all')
      const targetPlatforms = selectedPlatforms.includes('all') 
        ? [rule.platform === 'all' ? 'tiktok' : rule.platform] // fallback to rule's platform or tiktok
        : selectedPlatforms;

      const platformAssessments = targetPlatforms
        .filter(p => rule.platform === 'all' || rule.platform === p)
        .map(p => ({
          platform: p,
          decision: rule.risk_action,
          reason: rule.explanation
        }));

      // Only add finding if it applies to at least one of the active platforms
      if (platformAssessments.length === 0) {
        continue;
      }

      findings.push({
        id: crypto.randomUUID(),
        source: 'rule',
        rule_id: rule.id,
        category: rule.category,
        severity: rule.severity,
        confidence: null,
        decision: rule.risk_action,
        reason: rule.explanation,
        matched_text: matchedText,
        start_index: startIndex,
        end_index: endIndex,
        platform_assessments_json: JSON.stringify(platformAssessments),
        suggestion: rule.safe_guidance || ''
      });
    }
  }

  return findings;
}
