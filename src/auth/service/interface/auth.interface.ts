import { LoginUserDto } from "../../../user/model/dto/loginUser.dto";
import { RegisterUserDto } from "../../../user/model/dto/registerUser.dto";
import { UserEntity } from "../../../user/model/user.entity";

export abstract class IAuthService {
    abstract registerUser(dto: RegisterUserDto): Promise<UserEntity>;
    abstract loginUser(dto: LoginUserDto): Promise<{ token: string }>;
    abstract logout(token: string): Promise<{ message: string }>;
    abstract isTokenBlacklisted(token: string): boolean;
}
