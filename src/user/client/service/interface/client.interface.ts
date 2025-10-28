import { VinylDto } from '../../../../vinyl/model/dto/vinyl.dto';
import { UserDto } from '../../../model/dto/user.dto';
import { UpdateUserDto } from '../../../model/dto/user/updateUser.dto';

export abstract class IClientService {
    abstract getProfile(userId: string): Promise<UserDto>;
    abstract updateProfile(
        userId: string,
        dto: UpdateUserDto
    ): Promise<UserDto>;
    abstract deleteProfile(userId: string): Promise<{ message: string }>;
    abstract getPurchasedVinyls(userId: string): Promise<VinylDto[]>;
}
