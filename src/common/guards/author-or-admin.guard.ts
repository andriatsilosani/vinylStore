import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../user/types/user.type';
import { Request } from 'express';

@Injectable()
export class AuthorOrAdminGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest() as Request & {
            resource?: any;
            user?: any;
        };
        const user = request.user;
        const resource = request.resource;

        if (!user) {
            throw new ForbiddenException('Unauthorized: missing user context');
        }

        if (user.role === UserRole.ADMIN) {
            return true;
        }

        if (!resource || !('user' in resource || 'owner' in resource)) {
            throw new ForbiddenException(
                'Resource not found or improperly attached'
            );
        }

        const authorId =
            resource.user?.id || resource.owner?.id || resource.authorId;

        if (authorId !== user.id) {
            throw new ForbiddenException('Access denied: not author or admin');
        }

        return true;
    }
}
