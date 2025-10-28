import { PaginationReviewDto } from '../../../common/dto/pagination-review.dto';
import { IPaginationResponse } from '../../../common/types/pagination.interface';
import { UserEntity } from '../../../user/model/user.entity';
import { CreateReviewDto } from '../../model/dto/createReview.dto';
import { ReviewDto } from '../../model/dto/review.dto';

export abstract class IReviewService {
    abstract createReview(
        userId: string,
        dto: CreateReviewDto
    ): Promise<ReviewDto>;
    abstract getReviews(
        vinylId: string,
        pagination: PaginationReviewDto
    ): Promise<IPaginationResponse<ReviewDto>>;
    abstract deleteReview(
        reviewId: string,
        user: UserEntity
    ): Promise<{ message: string }>;
}
