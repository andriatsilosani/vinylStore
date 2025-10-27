import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import {
    IUserTokenPayload,
    AuthenticatedRequest,
} from '../types/jwt-auth.interface';
import { UnauthorizedException } from '@nestjs/common';

export const User = createParamDecorator(
    (
        data: keyof IUserTokenPayload | undefined,
        context: ExecutionContext
    ): IUserTokenPayload | string | number | boolean | undefined => {
        const request = context
            .switchToHttp()
            .getRequest<AuthenticatedRequest>();
        const user = request.user;

        if (!user) {
            throw new UnauthorizedException('User not authenticated');
        }

        if (typeof data === 'string') {
            return user[data as keyof IUserTokenPayload];
        }

        return user;
    }
);
