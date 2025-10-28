import {
    BadRequestException,
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { VinylEntity } from '../model/vinyl.entity';
import { IVinylService } from './interface/IVinylService.interface';
import { CreateVinylDto } from '../model/dto/createVinyl.dto';
import { VinylDto } from '../model/dto/vinyl.dto';
import { UpdateVinylDto } from '../model/dto/updateVinyl.dto';
import { VinylRepository } from '../repository/vinyl.repository';
import { ILogService } from '../../log/service/interface/log.interface';
import { IPaginationResponse } from '../../common/types/pagination.interface';
import { PaginationVinylDto } from '../../common/dto/pagination-vinyl.dto';
import { TelegramService } from '../../telegram/service/telegram.service';

@Injectable()
export class VinylService extends IVinylService {
    constructor(
        private readonly vinylRepository: VinylRepository,
        @Inject(ILogService) private readonly logService: ILogService,
        private readonly telegramService: TelegramService
    ) {
        super();
    }

    async findAll(
        pagination: PaginationVinylDto
    ): Promise<IPaginationResponse<VinylDto>> {
        const { page, limit, sortBy, order } = pagination;
        const [vinyls, total] = await this.vinylRepository.findAndCount({
            relations: ['reviews', 'reviews.user'],
            order: sortBy ? { [sortBy]: order } : {},
            skip: (page - 1) * limit,
            take: limit,
        });

        const items = vinyls.map((v) => {
            const firstReview = v.reviews?.[0];
            const averageScore =
                v.reviews && v.reviews.length > 0
                    ? v.reviews.reduce((sum, r) => sum + r.score, 0) /
                      v.reviews.length
                    : 0;

            return new VinylDto({
                ...v,
                firstReviewComment: firstReview?.comment ?? null,
                firstReviewUser: firstReview
                    ? `${firstReview.user.firstName} ${firstReview.user.lastName}`
                    : null,
                averageScore,
            });
        });

        return { items, total, page, limit };
    }

    async findOne(id: string): Promise<VinylEntity> {
        const vinyl = await this.vinylRepository.findOneBy({ id });
        if (!vinyl) {
            throw new NotFoundException(`Vinyl with ID ${id} not found`);
        }
        return vinyl;
    }

    async createVinyl(dto: CreateVinylDto, userId: string): Promise<VinylDto> {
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
            const saved = await this.vinylRepository.save(vinyl);

            await this.telegramService.postVinyl({
                title: saved.title,
                price: saved.price,
                link: `http://localhost:3000/vinyl/${saved.id}`,
            });

            await this.logService.createLog('Vinyl', 'create', userId, {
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
        id: string,
        dto: UpdateVinylDto,
        userId: string
    ): Promise<VinylDto> {
        const vinyl = await this.findOne(id);
        if (!vinyl) throw new NotFoundException('Vinyl Not Found');

        if (dto.title) vinyl.title = dto.title;
        if (dto.description) vinyl.description = dto.description;
        if (dto.price) vinyl.price = dto.price;
        if (dto.image) vinyl.image = dto.image;
        if (dto.authorName) vinyl.authorName = dto.authorName;

        const updated = await this.vinylRepository.save(vinyl);

        await this.logService.createLog('Vinyl', 'update', userId, {
            params: { id },
            body: { ...dto },
            result: { id: updated.id },
        });

        return new VinylDto(updated);
    }

    async deleteVinyl(
        id: string,
        userId: string
    ): Promise<{ message: string }> {
        const vinyl = await this.findOne(id);
        if (!vinyl) {
            throw new NotFoundException('Vinyl Not Found');
        }
        await this.vinylRepository.remove(vinyl);

        await this.logService.createLog('Vinyl', 'delete', userId, {
            params: { id },
            result: { message: 'Vinyl Removed Successfully' },
        });

        return { message: 'Vinyl Removed Successfully' };
    }

    async searchVinyls(
        query: string,
        pagination: PaginationVinylDto
    ): Promise<IPaginationResponse<VinylDto>> {
        const { page, limit, sortBy, order } = pagination;

        const qb = this.vinylRepository
            .createQueryBuilder('vinyl')
            .leftJoinAndSelect('vinyl.reviews', 'reviews')
            .leftJoinAndSelect('reviews.user', 'user')
            .where('LOWER(vinyl.title) LIKE LOWER(:query)', {
                query: `%${query}%`,
            })
            .orWhere('LOWER(vinyl.authorName) LIKE LOWER(:query)', {
                query: `%${query}%`,
            })
            .skip((page - 1) * limit)
            .take(limit);

        if (sortBy) {
            qb.orderBy(`vinyl.${sortBy}`, order);
        }

        const [vinyls, total] = await qb.getManyAndCount();

        const items = vinyls.map((v) => {
            const firstReview = v.reviews?.[0];
            const averageScore =
                v.reviews && v.reviews.length > 0
                    ? v.reviews.reduce((sum, r) => sum + r.score, 0) /
                      v.reviews.length
                    : 0;

            return new VinylDto({
                ...v,
                firstReviewComment: firstReview?.comment ?? null,
                firstReviewUser: firstReview
                    ? `${firstReview.user.firstName} ${firstReview.user.lastName}`
                    : null,
                averageScore,
            });
        });

        return { items, total, page, limit };
    }
}
