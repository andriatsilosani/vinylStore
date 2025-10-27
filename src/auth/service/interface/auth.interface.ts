import { AuthResponseDto } from '../../../user/model/dto/auth/authResponse.dto';
import { LoginUserDto } from '../../../user/model/dto/auth/loginUser.dto';
import { RegisterUserDto } from '../../../user/model/dto/auth/registerUser.dto';
import { UserEntity } from '../../../user/model/user.entity';
import { IGoogleUser } from '../../types/auth.type';

export abstract class IAuthService {
    abstract registerUser(dto: RegisterUserDto): Promise<UserEntity>;
    abstract loginUser(dto: LoginUserDto): Promise<{ token: string }>;
    abstract logout(token: string): Promise<{ message: string }>;
    abstract isTokenBlacklisted(token: string): boolean;
    abstract validateGoogleUser(data: IGoogleUser): Promise<AuthResponseDto>;
}
