import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";

export interface AuthUser {
    userId: string,
    tenantId: string,
    role: string
}

export interface AuthenticatedRequest extends Request {
    user: AuthUser
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor (private jwtService: JwtService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
        const token = this.extractAccessToken(request)

        if (!token) {
            throw new UnauthorizedException('Access token is missing');
        }

        try {
            const payload = await this.jwtService.verifyAsync<{
                sub: string;
                tenantId: string;
                role: string
            }>(token)

            request.user = {
                userId: payload.sub,
                tenantId: payload.tenantId,
                role: payload.role
            }

        } catch (error) {
            console.error("JWT Verification Error:", error);
            throw new UnauthorizedException('Invalid or expired token');
        }

        return true
        
    }

    private extractAccessToken(request: Request): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? []
        return type === 'Bearer' ? token : undefined
    }


}