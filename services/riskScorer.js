/**
 * Calculates overall risk score, risk level, hard block status, and risk summary.
 */
export function calculateRisk(findings = [], aiAdjustment = 0, isSponsored = false, isAiGenerated = false) {
  // 1. Prohibited rules trigger hardBlock = true
  const hasProhibitedRule = findings.some(f => f.source === 'rule' && f.decision === 'prohibited');
  
  if (hasProhibitedRule) {
    // Collect categories that triggered hard block
    const hardBlockCategories = [...new Set(
      findings.filter(f => f.source === 'rule' && f.decision === 'prohibited').map(f => f.category)
    )];
    
    return {
      score: 100,
      level: 'CRITICAL',
      hardBlock: true,
      summary: `Nội dung bị KHÓA ĐĂNG (Hard Block) do trực tiếp vi phạm chính sách cấm thuộc nhóm: ${hardBlockCategories.join(', ')}.`
    };
  }

  // 2. Calculate S_max, N_high, N_medium
  let sMax = 0;
  let nHigh = 0;
  let nMedium = 0;

  const categoriesSet = new Set();

  for (const finding of findings) {
    categoriesSet.add(finding.category);
    
    if (finding.severity > sMax) {
      sMax = finding.severity;
    }
    
    if (finding.severity >= 4) {
      nHigh++;
    } else if (finding.severity === 3) {
      nMedium++;
    }
  }

  // 3. Calculate Context Penalties (P_context)
  let pContext = 0;
  // If we have health and some high-severity sales-like terms or multiple categories
  const hasHealth = categoriesSet.has('health');
  const hasFinance = categoriesSet.has('finance');
  const hasScam = categoriesSet.has('scam');
  const hasRegulated = categoriesSet.has('regulated_goods');

  // Multi-risk combination penalty
  if ((hasHealth || hasFinance) && (hasScam || hasRegulated || nHigh > 0)) {
    pContext += 15;
  }
  
  if (isSponsored && (hasHealth || hasFinance)) {
    pContext += 10; // Extra penalty for commercial sponsored posts with health/finance claims
  }

  // 4. Clamped AI adjustment (-10 to +15)
  const clampedAiAdjustment = Math.max(-10, Math.min(15, aiAdjustment));

  // 5. Overall score formula
  const baseScore = 20 * sMax + 10 * nHigh + 4 * nMedium;
  const calculatedScore = baseScore + pContext + clampedAiAdjustment;
  const finalScore = Math.max(0, Math.min(100, calculatedScore));

  // Determine risk level based on final score
  let level = 'LOW';
  if (finalScore >= 75) {
    level = 'HIGH';
  } else if (finalScore >= 40) {
    level = 'MEDIUM';
  } else if (finalScore > 0) {
    level = 'LOW';
  }

  // Generate summary
  let summary = 'Chưa phát hiện rủi ro rõ rệt trong nội dung.';
  if (finalScore > 0) {
    const listCategories = [...categoriesSet].join(', ');
    summary = `Nội dung có mức rủi ro ${level} (Điểm: ${finalScore}/100) liên quan đến các nhóm chính sách: ${listCategories || 'chưa phân loại'}.`;
    if (pContext > 0) {
      summary += ' Phạt điểm bổ sung do tổ hợp ngữ cảnh thương mại nhạy cảm.';
    }
    if (clampedAiAdjustment !== 0) {
      summary += ` AI điều chỉnh điểm: ${clampedAiAdjustment > 0 ? '+' : ''}${clampedAiAdjustment}.`;
    }
  }

  return {
    score: finalScore,
    level,
    hardBlock: false,
    summary
  };
}
