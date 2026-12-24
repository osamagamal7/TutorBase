import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().default(4200),
  NODE_ENV: z.enum(['development', 'production', 'test']),
});

export type Env = z.infer<typeof envSchema>;
