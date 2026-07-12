import { z } from 'zod';

export const analyzeRequestSchema = z.object({
  text: z.string().trim().min(1, 'Nội dung không được để trống').max(5000, 'Nội dung tối đa 5000 ký tự'),
  platforms: z.array(z.enum(['tiktok', 'facebook', 'instagram'])).min(1, 'Chọn ít nhất một nền tảng'),
  contentType: z.string().default('caption'),
  options: z.object({
    isBrandedContent: z.boolean().default(false),
    isAiGenerated: z.boolean().default(false)
  }).default({
    isBrandedContent: false,
    isAiGenerated: false
  })
});
