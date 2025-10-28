import { InjectRepository } from '@nestjs/typeorm';
import {
    BadRequestException,
    ForbiddenException,
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { ReviewEntity } from '../model/review.entity';
import { Repository } from 'typeorm';
import { VinylEntity } from '../../vinyl/model/vinyl.entity';
import { UserEntity } from '../../user/model/user.entity';
import { CreateReviewDto } from '../model/dto/createReview.dto';
import { ReviewDto } from '../model/dto/review.dto';
import { IReviewService } from './interface/review.interface';
import { UserRole } from '../../user/types/user.type';
import { ILogService } from '../../log/service/interface/log.interface';
import { IPaginationResponse } from '../../common/types/pagination.interface';
import { PaginationReviewDto } from '../../common/dto/pagination-review.dto';

@Injectable()
export class ReviewService extends IReviewService {
    constructor(
        @InjectRepository(ReviewEntity)
        private readonly reviewRepository: Repository<ReviewEntity>,
        @InjectRepository(VinylEntity)
        private readonly vinylRepository: Repository<VinylEntity>,
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,
        @Inject(ILogService) private readonly logService: ILogService
    ) {
        super();
    }

    async createReview(
        userId: string,
        dto: CreateReviewDto
    ): Promise<ReviewDto> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });

        if (!dto.vinylId) {
            throw new BadRequestException('vinylId is required');
        }
        const vinyl = await this.vinylRepository.findOne({
            where: { id: dto.vinylId },
            relations: ['reviews'],
        });

        if (!user || !vinyl) {
            throw new NotFoundException('User or Vinyl not found');
        }

        const review = this.reviewRepository.create({
            comment: dto.comment,
            score: dto.score,
            user,
            vinyl,
        });

        const saved = await this.reviewRepository.save(review);

        const reviews = await this.reviewRepository.find({
            where: { vinyl: { id: dto.vinylId } },
        });
        vinyl.averageScore =
            reviews.reduce((a, r) => a + r.score, 0) / reviews.length;
        await this.vinylRepository.save(vinyl);

        await this.logService.createLog('Review', 'create', userId, {
            body: { ...dto },
            result: { id: saved.id, vinylId: dto.vinylId, score: dto.score },
        });

        return new ReviewDto(saved);
    }

    async getReviews(
        vinylId: string,
        pagination: PaginationReviewDto
    ): Promise<IPaginationResponse<ReviewDto>> {
        const { page = 1, limit = 10 } = pagination;

        const [reviews, total] = await this.reviewRepository.findAndCount({
            where: { vinyl: { id: vinylId } },
            relations: ['user', 'vinyl'],
            order: { createdAt: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        const items = reviews.map((r) => new ReviewDto(r));

        return { items, total, page, limit };
    }

    async deleteReview(
        reviewId: string,
        user: UserEntity
    ): Promise<{ message: string }> {
        const review = await this.reviewRepository.findOne({
            where: { id: reviewId },
            relations: ['user'],
        });

        if (!review) {
            throw new NotFoundException('Review not found');
        }

        const isAuthor = review.user.id === user.id;
        const isAdmin = user.role === UserRole.ADMIN;

        if (!isAuthor && !isAdmin) {
            throw new ForbiddenException('You cannot delete this review');
        }

        await this.reviewRepository.remove(review);

        await this.logService.createLog('Review', 'delete', user.id, {
            params: { id: reviewId },
            result: { message: 'Review deleted successfully' },
        });

        return { message: 'Review deleted successfully' };
    }
}
