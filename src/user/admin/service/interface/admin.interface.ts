import { VinylDto } from '../../../../vinyl/model/dto/vinyl.dto';
import { CreateVinylDto } from '../../../../vinyl/model/dto/createVinyl.dto';
import { UpdateVinylDto } from '../../../../vinyl/model/dto/updateVinyl.dto';
import { UserDto } from '../../../../user/model/dto/user.dto';

export abstract class IAdminService {
    abstract createVinyl(
        dto: CreateVinylDto,
        adminId: string
    ): Promise<VinylDto>;
    abstract updateVinyl(
        vinylId: string,
        dto: UpdateVinylDto,
        adminId: string
    ): Promise<VinylDto>;
    abstract deleteVinyl(
        vinylId: string,
        adminId: string
    ): Promise<{ message: string }>;

    abstract getAllUsers(): Promise<UserDto[]>;
    abstract deleteUser(
        userId: string,
        adminId: string
    ): Promise<{ message: string }>;

    // abstract getSystemLogs(): Promise<any[]>;
}
