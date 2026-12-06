import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDocumentDTO, UpdateDocumentDTO } from './dto/documents.dto.js';
import { Prisma } from '../generated/prisma/client.js';
import { AuthUser } from '../auth/guards/jwt-auth.guard.js';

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

    async update(user: AuthUser, tenantId: string, id: string, dto: UpdateDocumentDTO) {
        const doc = await this.findOne(tenantId, id)
        
        if (user.role === 'EDITOR' && doc.createdById !== user.userId) {
            throw new ForbiddenException('Editors can only update their own documents')
        }

        return this.prisma.document.update({
            where: { id },
            data: {
                ...(dto.title !== undefined && { title: dto.title?.trim() }),
                ...(dto.data !== undefined && { data: dto.data as Prisma.InputJsonValue })
            }
        })
    }

    async delete(user: AuthUser, tenantId: string, id: string) {

        const doc = await this.findOne(tenantId, id)
        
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
