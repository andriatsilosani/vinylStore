import { Repository } from 'typeorm';
import { IClientService } from './interface/client.interface';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { UserEntity } from '../../model/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { UserDto } from '../../model/dto/user.dto';
import { UpdateUserDto } from '../../model/dto/user/updateUser.dto';
import { ILogService } from '../../../log/service/interface/log.interface';
import { VinylDto } from '../../../vinyl/model/dto/vinyl.dto';

@Injectable()
export class ClientService extends IClientService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,
        @Inject(ILogService) private readonly logService: ILogService
    ) {
        super();
    }

    async getProfile(userId: string): Promise<UserDto> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['reviews', 'purchasedVinyls'],
        });

        if (!user) throw new NotFoundException('User not found');
        return new UserDto(user);
    }

    async updateProfile(userId: string, dto: UpdateUserDto): Promise<UserDto> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) throw new NotFoundException('User not found');

        if (dto.firstName) user.firstName = dto.firstName;
        if (dto.lastName) user.lastName = dto.lastName;
        if (dto.avatar) user.avatar = dto.avatar;

        const updatedUser = await this.userRepository.save(user);

        await this.logService.createLog('User', 'update', userId, {
            body: { ...dto },
            result: { message: 'Profile updated successfully' },
        });

        return new UserDto(updatedUser);
    }

    async deleteProfile(userId: string): Promise<{ message: string }> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) throw new NotFoundException('User not found');

        await this.userRepository.remove(user);

        await this.logService.createLog('User', 'delete', userId, {
            params: { userId },
            result: { message: 'Profile deleted successfully' },
        });

        return { message: 'Profile deleted successfully' };
    }

    async getPurchasedVinyls(userId: string): Promise<VinylDto[]> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['purchasedVinyls'],
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user.purchasedVinyls.map((v) => new VinylDto(v));
    }
}
