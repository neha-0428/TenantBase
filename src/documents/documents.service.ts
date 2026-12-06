import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDocumentDTO, UpdateDocumentDTO } from './dto/documents.dto.js';
import { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class DocumentsService {
    constructor(private prisma: PrismaService) {}

    create(tenantId: string, userId: string, dto: CreateDocumentDTO) {
        return this.prisma.document.create({
            data: {
                title: dto.title.trim(),
                data: dto.data as Prisma.InputJsonValue,
                tenantId,
                createdById: userId
            }
        })
    }

    findAll(tenantId: string) {
        return this.prisma.document.findMany({
            where: {
                tenantId,
                deletedAt: null
            },
            orderBy: {
                createdAt: 'desc'
            }
        })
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

    async update(tenantId: string, id: string, dto: UpdateDocumentDTO) {
        await this.findOne(tenantId, id)

        return this.prisma.document.update({
            where: { id },
            data: {
                ...(dto.title !== undefined && { title: dto.title?.trim() }),
                ...(dto.data !== undefined && { data: dto.data as Prisma.InputJsonValue })
            }
        })
    }

    async delete(tenantId: string, id: string) {
        const result = await this.prisma.document.updateMany({
            where: {
                id,
                tenantId,
                deletedAt: null
            },
            data: {
                deletedAt: new Date()
            }
        })

        if (result.count === 0) {
            throw new NotFoundException('Document Not Found')
        }

        return { message: 'Document deleted successfully' };
    }


}
