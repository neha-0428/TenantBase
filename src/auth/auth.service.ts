import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';
import { LoginDTO, RegisterDTO } from './dto/auth.dto.js';
import bcrypt from 'bcrypt'

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService
    ) {}

    async register(dto: RegisterDTO) {
        const email = dto.email.toLowerCase().trim()
        const slug = dto.companyName
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');

        const existingUser = await this.prisma.user.findUnique({
            where: { email }
        })

        if (existingUser) {
            throw new ConflictException('An account with this email already exists')
        }

        const existingTenant = await this.prisma.tenant.findUnique({
            where: { slug }
        })
        
        if (existingTenant) {
            throw new ConflictException('A Company with this name already exists')
        }

        const hashPassword = await bcrypt.hash(dto.password, 10)

        const { tenant, user } = await this.prisma.$transaction(async (tx) => {
            const tenant = await tx.tenant.create({
                data: {
                    name: dto.companyName.trim(),
                    slug
                }
            })

            const user = await tx.user.create({
                data: {
                    name: dto.name.trim(),
                    email,
                    password: hashPassword,
                    role: 'ADMIN',
                    tenantId: tenant.id
                }
            })

            return { tenant, user }
        })

        const accessToken = await this.signToken(user.id, tenant.id, user.role)

        return {
            accessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                tenantId: user.tenantId,
                tenantSlug: tenant.slug
            }
        }


    }

    async login(dto: LoginDTO) {
        const email = dto.email.toLowerCase().trim()

        const user = await this.prisma.user.findUnique({
            where: { email }
        })

        if (!user || user.deletedAt) {
            throw new UnauthorizedException('Invalid email or password')
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.password)

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password')
        }

        const accessToken = await this.signToken(user.id, user.tenantId, user.role)

        return {
            accessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                tenantId: user.tenantId,
            }
        }

    }

    private signToken(userId: string, tenantId: string, role: string) {
        return this.jwtService.signAsync({
            sub: userId,
            tenantId,
            role
        })
    }
}
