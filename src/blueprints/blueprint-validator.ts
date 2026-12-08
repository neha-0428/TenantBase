import { z } from 'zod'
import { BlueprintDefinition } from './dto/blueprints.dto.js';
import { BadRequestException } from '@nestjs/common';

export function buildZodSchemaFromBlueprint(definition: BlueprintDefinition) {
    const shape: Record<string, z.ZodType> = {}

    for (let field of definition.fields) {
        let fieldSchema: z.ZodType

        switch(field.type) {
            case 'string':
                fieldSchema = z.string()
                break;
            case 'number':
                fieldSchema = z.number()
                break
            case 'boolean':
                fieldSchema = z.boolean()
                break;
            case 'string[]':
                fieldSchema = z.array(z.string())
                break
        }

        shape[field.name] = field.required ? fieldSchema : fieldSchema.optional()

    }
    
    return z.object(shape).strict()
}

export function validateDataAgainstBlueprint(
    definition: BlueprintDefinition, data: Record<string, unknown>
) {
    const dynamicSchema = buildZodSchemaFromBlueprint(definition)
    const result = dynamicSchema.safeParse(data)

    if (!result.success) {
        throw new BadRequestException({
            message: 'Document data does not match blueprint schema',
            errors: result.error.issues.map((issue) => ({
                field: issue.path.length > 0 ? `data.${issue.path.join('.')}` : 'data',
                message: issue.message,
            })),
        });
    }

    return result.data
}