import {
    BadRequestException,
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { IAdminService } from './interface/admin.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { VinylEntity } from '../../../vinyl/model/vinyl.entity';
import { Repository } from 'typeorm';
import { CreateVinylDto } from '../../../vinyl/model/dto/createVinyl.dto';
import { UpdateVinylDto } from '../../../vinyl/model/dto/updateVinyl.dto';
import { VinylDto } from '../../../vinyl/model/dto/vinyl.dto';
import { UserDto } from '../../model/dto/user.dto';
import { UserEntity } from '../../model/user.entity';
import { ILogService } from '../../../log/service/interface/log.interface';
import { ILogResponse } from '../../../log/types/log.types';

@Injectable()
export class AdminService extends IAdminService {
    constructor(
        @InjectRepository(VinylEntity)
        private readonly vinylRepository: Repository<VinylEntity>,
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,
        @Inject(ILogService) private readonly logService: ILogService
    ) {
        super();
    }

    async createVinyl(dto: CreateVinylDto, adminId: string): Promise<VinylDto> {
        try {
            const { title, authorName, price, description, image } = dto;

            if (!title?.trim() || !authorName || !price) {
                throw new BadRequestException('Missing Required Fields');
            }

            const duplicate = await this.vinylRepository.findOne({
                where: { title },
            });
            if (duplicate) {
                throw new BadRequestException(
                    'Vinyl with this title already exists'
                );
            }

            const numericPrice = Number(price);
            if (isNaN(numericPrice)) {
                throw new BadRequestException('Price must be a valid number');
            }

            const vinyl = this.vinylRepository.create({
                title,
                authorName,
                price: numericPrice,
                description,
                image,
            });

            const savedVinyl = await this.vinylRepository.save(vinyl);
            await this.logService.createLog('Vinyl', 'create', adminId, {
                body: { ...dto },
                result: { id: savedVinyl.id, title: savedVinyl.title },
            });
            return new VinylDto(savedVinyl);
        } catch (error: any) {
            console.error('Error creating vinyl:', error.message);
            if (error.code === '23505') {
                throw new BadRequestException(
                    'A vinyl with this title already exists'
                );
            }
            throw error;
        }
    }

    async updateVinyl(
        vinylId: string,
        dto: UpdateVinylDto,
        adminId: string
    ): Promise<VinylDto> {
        const vinyl = await this.vinylRepository.findOne({
            where: { id: vinylId },
        });
        if (!vinyl) throw new NotFoundException('Vinyl Not Found');

        if (dto.title) vinyl.title = dto.title;
        if (dto.description) vinyl.description = dto.description;
        if (dto.price) vinyl.price = dto.price;
        if (dto.image) vinyl.image = dto.image;
        if (dto.authorName) vinyl.authorName = dto.authorName;

        const updated = await this.vinylRepository.save(vinyl);
        await this.logService.createLog('Vinyl', 'update', adminId, {
            params: { id: vinylId },
            body: { ...dto },
            result: { id: updated.id },
        });
        return new VinylDto(updated);
    }

    async deleteVinyl(
        vinylId: string,
        adminId: string
    ): Promise<{ message: string }> {
        const vinyl = await this.vinylRepository.findOne({
            where: { id: vinylId },
        });
        if (!vinyl) {
            throw new NotFoundException('Vinyl Not Found');
        }
        await this.vinylRepository.remove(vinyl);

        await this.logService.createLog('Vinyl', 'delete', adminId, {
            params: { id: vinylId },
            result: { message: 'Vinyl Removed Successfully' },
        });

        return { message: 'Vinyl Removed Successfully' };
    }

    async getAllUsers(): Promise<UserDto[]> {
        const users = await this.userRepository.find({
            relations: ['reviews', 'purchasedVinyls'],
        });

        return users.map((u) => new UserDto(u));
    }

    async deleteUser(
        userId: string,
        adminId: string
    ): Promise<{ message: string }> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) throw new NotFoundException('User not found');

        await this.userRepository.remove(user);

        await this.logService.createLog('User', 'delete', adminId, {
            params: { id: userId },
            result: { message: 'Profile deleted successfully' },
        });

        return { message: 'Profile deleted successfully' };
    }
}
