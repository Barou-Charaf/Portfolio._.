import { z } from 'zod';

// Avoid eval probes under the production CSP. The regular parser is sufficient for these forms.
z.config({ jitless: true });

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(20).max(5000),
  website: z.string().max(0).optional(),
  startedAt: z.number().finite(),
});
