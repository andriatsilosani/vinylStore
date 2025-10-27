import { Repository } from 'typeorm';
import { IClientService } from './interface/client.interface';
import { Injectable, NotFoundException } from '@nestjs/common';
import { UserEntity } from '../../model/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { UserDto } from '../../model/dto/user.dto';
import { UpdateUserDto } from '../../model/dto/user/updateUser.dto';

@Injectable()
export class ClientService extends IClientService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>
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

        return new UserDto(updatedUser);
    }

    async deleteProfile(userId: string): Promise<{ message: string }> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) throw new NotFoundException('User not found');

        await this.userRepository.remove(user);

        return { message: 'Profile deleted successfully' };
    }
}
