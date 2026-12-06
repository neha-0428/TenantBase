import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { ROLES_KEY, UserRole } from "../decorators/roles.decorators.js";
import { AuthenticatedRequest } from "./jwt-auth.guard.js";


@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
            ROLES_KEY,
            [context.getHandler(), context.getClass()]
        )

        if (!requiredRoles || requiredRoles.length === 0) {
            return true
        }

        const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
        const userRole = request.user?.role as UserRole | undefined

        if (!userRole || !requiredRoles.includes(userRole)) {
            throw new ForbiddenException(
                'You do not have permission to perform this action'
            )
        }

        return true
        
    }
}