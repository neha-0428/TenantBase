import { z } from 'zod'

export const blueprintFieldSchema = z.object({
    name: z.string()
            .min(1, 'Name field is required')
            .regex(/^[a-zA-Z0-9_]+$/, 'Field name must be alphanumeric or underscore'),
    type: z.enum(['string', 'number', 'boolean', 'string[]']),
    required: z.boolean().default(false)
})

export const blueprintDefinitionSchema = z.object({
    fields: z.array(blueprintFieldSchema)
                .min(1, 'Blueprint must define atleast one field')
})

export const createBlueprintSchema = z.object({
    title: z.string()
            .min(2, 'A blueprint name must be atleast 2 characters'),
    schema: blueprintDefinitionSchema
})

export const updateBlueprintSchema = z.object({
    name: z.string().min(2).max(100).optional(),
    schema: blueprintDefinitionSchema.optional()
}).refine((val) => val.name !== undefined || val.schema !== undefined, {
    message: 'At least one of name or schema must be provided',
})

export type BlueprintDefinition = z.infer<typeof blueprintDefinitionSchema>
export type CreateBlueprintDTO = z.infer<typeof createBlueprintSchema>
export type UpdateBlueprintDTO = z.infer<typeof updateBlueprintSchema>