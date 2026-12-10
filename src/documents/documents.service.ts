import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDocumentDTO, UpdateDocumentDTO } from './dto/documents.dto.js';
import { Prisma } from '../generated/prisma/client.js';
import { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { BlueprintsService } from '../blueprints/blueprints.service.js';
import { validateDataAgainstBlueprint } from '../blueprints/blueprint-validator.js';
import { BlueprintDefinition } from '../blueprints/dto/blueprints.dto.js';

@Injectable()
export class DocumentsService {
    constructor(
        private prisma: PrismaService,
        private blueprintService: BlueprintsService
    ) {}

    async create(user: AuthUser, dto: CreateDocumentDTO) {
        let validatedData: Record<string, unknown> = dto.data

        if (dto.blueprintId) {
            const blueprint = await this.blueprintService.findOne(
                user.tenantId,
                dto.blueprintId
            )
            
            validatedData = validateDataAgainstBlueprint(
                blueprint.schema as BlueprintDefinition,
                dto.data
            )
        }

        return this.prisma.document.create({
            data: {
                title: dto.title.trim(),
                data: validatedData as Prisma.InputJsonValue,
                tenantId: user.tenantId,
                createdById: user.userId,
                blueprintId: dto.blueprintId ?? null
            }
        })
    }

    async findAll(tenantId: string, page = 1, limit = 20) {
        const safePage = Math.max(1, page)
        const safeLimit = Math.max(100, Math.max(1, limit))
        const skip = (safePage - 1) * safeLimit

        const where = {
                tenantId,
                deletedAt: null
            };

        const [data, total] = await Promise.all([
            this.prisma.document.findMany({
                where: where,
                orderBy: {
                    createdAt: 'desc'
                },
                skip,
                take: safeLimit
            }),
            this.prisma.document.count({ where })

        ])

        return {
            data,
            meta: {
                total,
                page: safePage,
                limit: safeLimit,
                totalPages: Math.ceil(total / safeLimit)
            }
        }
    }

    async findOne(tenantId: string, id: string) {
        const doc = await this.prisma.document.findFirst({
            where: {
                id,
                tenantId,
                deletedAt: null
            }
        })

        if (!doc) {
            throw new NotFoundException('Document Not Found')
        }

        return doc
    }

    async update(user: AuthUser, id: string, dto: UpdateDocumentDTO) {
        const doc = await this.findOne(user.tenantId, id)
        
        if (user.role === 'EDITOR' && doc.createdById !== user.userId) {
            throw new ForbiddenException('Editors can only update their own documents')
        }

        let dataToSave: Record<string, unknown> | undefined

        if (dto.data !== undefined) {
            const existingData = doc.data && typeof doc.data === 'object' && !Array.isArray(doc.data)
            ? (doc.data as Record<string, unknown>)
            : {}

            const mergedData = { ...existingData, ...dto.data }

            if (doc.blueprintId) {
                const blueprint = await this.prisma.blueprint.findFirst({
                    where: {
                        id: doc.blueprintId,
                        tenantId: user.tenantId,
                        deletedAt: null
                    }
                })

                if (blueprint) {
                    dataToSave = validateDataAgainstBlueprint(
                        blueprint.schema as BlueprintDefinition,
                        mergedData
                    )
                } else {
                    dataToSave = mergedData
                }
            } else {
                dataToSave = mergedData
            }
        }

        return this.prisma.document.update({
            where: { id },
            data: {
                ...(dto.title !== undefined && { title: dto.title?.trim() }),
                ...(dataToSave !== undefined && { data: dataToSave as Prisma.InputJsonValue })
            }
        })
    }

    async delete(user: AuthUser, id: string) {

        const doc = await this.findOne(user.tenantId, id)
        
        if (user.role === 'EDITOR' && doc.createdById !== user.userId) {
            throw new ForbiddenException('Editors can only update their own documents')
        }

        await this.prisma.document.update({
            where: {
                id: doc.id
            },
            data: {
                deletedAt: new Date()
            }
        })

        return { message: 'Document deleted successfully' };
    }


}
