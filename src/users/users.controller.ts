import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/guards/jwt-auth.guard.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipes.js';
import { type CreateUserDTO, createUserSchema } from './dto/users.dto.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorators.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class UsersController {
    constructor (private userService: UsersService) {}

    @Post()
    create(
        @Req() req: AuthenticatedRequest,
        @Body(new ZodValidationPipe(createUserSchema)) dto: CreateUserDTO,
    ) {
        return this.userService.create(req.user.tenantId, dto);
    }

    @Get()
    findAll(
        @Req() req: AuthenticatedRequest,
    ) {
        return this.userService.findAll(req.user.tenantId)
    }
}
