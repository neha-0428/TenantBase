import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipes.js';
import { loginSchema, registerSchema } from './dto/auth.dto.js';
import type { RegisterDTO, LoginDTO } from './dto/auth.dto.js';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new tenant workspace and ADMIN user' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['companyName', 'name', 'email', 'password'],
      properties: {
        companyName: { type: 'string', example: 'Acme Corp' },
        name: { type: 'string', example: 'Rohan Sharma' },
        email: { type: 'string', example: 'admin@acme.com' },
        password: { type: 'string', example: 'StrongPass123!' },
      },
    },
  })
  register(@Body(new ZodValidationPipe(registerSchema)) dto: RegisterDTO) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in and receive a JWT access token' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', example: 'admin@acme.com' },
        password: { type: 'string', example: 'StrongPass123!' },
      },
    },
  })
  login(@Body(new ZodValidationPipe(loginSchema)) dto: LoginDTO) {
    return this.authService.login(dto);
  }
}
