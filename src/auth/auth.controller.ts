import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipes.js';
import { loginSchema, registerSchema } from './dto/auth.dto.js';
import type {
    RegisterDTO,
    LoginDTO
} from './dto/auth.dto.js';
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    @Post('register')
    register(@Body(new ZodValidationPipe(registerSchema)) dto: RegisterDTO) {
        return this.authService.register(dto)
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    login(@Body(new ZodValidationPipe(loginSchema)) dto: LoginDTO) {
        return this.authService.login(dto)
    }
}
