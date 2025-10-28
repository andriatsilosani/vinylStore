import {
    CanActivate,
    ExecutionContext,
    Inject,
    Injectable,
    InternalServerErrorException,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
    AuthenticatedRequest,
    IUserTokenPayload,
} from '../types/jwt-auth.type';
import { IAuthService } from '../../auth/service/interface/auth.interface';
import { ConfigurationService } from '../../config/service/config.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        @Inject(IAuthService) private readonly authService: IAuthService,
        private readonly config: ConfigurationService
    ) {
        if (!config.getJwtSecret()) {
            throw new InternalServerErrorException(
                'JWT_SECRET environment variable is missing'
            );
        }
    }

    canActivate(context: ExecutionContext): boolean {
        const request = context
            .switchToHttp()
            .getRequest<AuthenticatedRequest>();
        const token = this.extractTokenFromHeader(request);

        if (!token) {
            throw new UnauthorizedException(
                'Missing or invalid authorization header'
            );
        }

        if (this.authService.isTokenBlacklisted(token)) {
            throw new UnauthorizedException(
                'Token has been invalidated. Please log in again.'
            );
        }

        try {
            const secret = this.config.getJwtSecret();
            if (!secret) {
                throw new InternalServerErrorException('jwt_secret not set');
            }

            const payload = this.jwtService.verify<IUserTokenPayload>(token, {
                secret,
            });
            request.user = payload;
            return true;
        } catch (error) {
            if (error instanceof InternalServerErrorException) {
                throw error;
            }

            throw new UnauthorizedException('Invalid or expired token');
        }
    }

    private extractTokenFromHeader(
        request: AuthenticatedRequest
    ): string | null {
        const authHeader = request.headers.authorization ?? null;
        if (!authHeader) {
            return null;
        }

        const [type, token] = authHeader.split(' ');

        const validToken: string | null =
            type === 'Bearer' && typeof token === 'string' ? token : null;

        return validToken;
    }
}
