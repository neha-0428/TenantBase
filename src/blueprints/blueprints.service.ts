import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBlueprintDTO, UpdateBlueprintDTO } from './dto/blueprints.dto.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

@Injectable()
export class BlueprintsService {
    constructor (private prisma: PrismaService) {}

    async create(tenantId: string, dto: CreateBlueprintDTO) {
        try {
            return await this.prisma.withTenant(tenantId, (tx) => 
                tx.blueprint.create({
                    data: {
                        name: dto.name.trim(),
                        schema: dto.schema as Prisma.InputJsonValue,
                        tenantId
                    }
                })
            )
        } catch (error) {
            if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new ConflictException('A blueprint with this name already exists in your workspace')
            }

            throw error
        }
    }

    findAll(tenantId: string) {
        return this.prisma.withTenant(tenantId, (tx) => 
            tx.blueprint.findMany({
                where: { 
                    tenantId,
                    deletedAt: null
                },
                orderBy: { createdAt: 'desc' }
            })
        )
    }

    async findOne(tenantId: string, id: string) {
        const blueprint = await this.prisma.withTenant(tenantId, (tx) => 
            tx.blueprint.findFirst({
                where: {
                    id,
                    tenantId: tenantId,
                    deletedAt: null
                }
            })
        )

        if (!blueprint) {
            throw new NotFoundException('Blueprint Not Found')
        }

        return blueprint
    }

    async update(tenantId: string, id: string, dto: UpdateBlueprintDTO) {
        await this.findOne(tenantId, id)

        try {
            return await this.prisma.withTenant(tenantId, (tx) => 
                tx.blueprint.update({
                    where: { id },
                    data: {
                        ...(dto.name !== undefined && { name: dto.name.trim() }),
                        ...(dto.schema !== undefined && { schema: dto.schema as Prisma.InputJsonValue })
                    }
                })
            )
        } catch (error) {
            if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new ConflictException('A blueprint with this name already exists in this workspace')
            }

            throw error
        }
    }

    async delete(tenantId: string, id: string) {
        await this.findOne(tenantId, id)

        const result = await this.prisma.withTenant(tenantId, (tx) => 
            tx.blueprint.updateMany({
                where: {
                    id,
                    tenantId,
                    deletedAt: null
                },
                data: {
                    deletedAt: new Date()
                }
            })
        )

        if (result.count === 0) {
            throw new NotFoundException('No Blueprint found')
        }

        return { "message" : "Blueprint Deleted Successfully!"}
    }
}
