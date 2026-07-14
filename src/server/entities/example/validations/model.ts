import { z } from 'zod';

export const exampleUpsertSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).optional(),
  description: z.string().default(''),
  done: z.boolean().default(false),
});

export const exampleDeleteSchema = z.object({
  id: z.string().min(1),
});

export const exampleGetByIdSchema = z.object({
  id: z.string().min(1),
});
