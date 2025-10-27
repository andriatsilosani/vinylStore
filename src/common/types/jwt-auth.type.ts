import { UserRole } from '../../user/types/user.type';

export interface IUserTokenPayload {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: UserRole;
    iat?: number;
    exp?: number;
}

export interface AuthenticatedRequest {
    headers: Record<string, string | undefined>;
    user?: IUserTokenPayload;
}
