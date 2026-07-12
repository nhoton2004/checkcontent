import { z } from 'zod';

export const geminiResponseSchema = z.object({
  risk_adjustment: z.number().int().min(-10).max(15).default(0),
  findings: z.array(
    z.object({
      category: z.enum(['scam', 'health', 'finance', 'regulated_goods', 'adult', 'toxic', 'misinformation', 'spam', 'other']),
      severity: z.number().int().min(1).max(5),
      decision: z.enum(['warning', 'needs_disclosure', 'restricted', 'prohibited']),
      quoted_text: z.string().nullable().optional(),
      reason: z.string().min(1, 'Reason cannot be empty'),
      suggestion: z.string().nullable().optional()
    })
  ).default([]),
  safe_rewrite: z.string().nullable().optional(),
  safe_rewrite_notes: z.array(z.string()).default([]),
  required_checks: z.array(z.string()).default([])
});
