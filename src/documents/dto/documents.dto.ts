import { z } from 'zod'

export const createDocumentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  blueprintId: z.string().uuid('Invalid blueprint format').optional(),
  data: z.record(z.string(), z.unknown()).default({}),
});

export const updateDocumentSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  data: z.record(z.string(), z.unknown()).optional(),
}).refine((val) => val.title !== undefined || val.data !== undefined, {
    message: 'At least one of title or data must be provided',
})

export const improveDocumentSchema = z.object({
  instruction: z.string().min(3).max(300).optional()
})

export type CreateDocumentDTO = z.infer<typeof createDocumentSchema>
export type UpdateDocumentDTO = z.infer<typeof updateDocumentSchema>
export type improveDocumentDTO = z.infer<typeof improveDocumentSchema>