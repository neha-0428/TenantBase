import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDTO } from './dto/users.dto.js';
import bcrypt from 'bcrypt'

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  tenantId: true,
  createdAt: true,
};
@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) {}

    async create(tenantId: string, dto: CreateUserDTO) {
        const email = dto.email.toLowerCase().trim()

        const existingUser = await this.prisma.user.findUnique({
            where: { email }
        })

        if (existingUser) {
            throw new ConflictException('A user with this email already exists')
        }

        const hashPassword = await bcrypt.hash(dto.password, 10)

        return this.prisma.user.create({
            data: {
                name: dto.name.trim(),
                email,
                password: hashPassword,
                role: dto.role,
                tenantId
            },
            select: safeUserSelect
        })
    }

    findAll(tenantId: string) {
        return this.prisma.user.findMany({
            where: { 
                tenantId,
                deletedAt: null
            },
            select: safeUserSelect,
            orderBy: { createdAt: 'desc' }
        })
    }
}
