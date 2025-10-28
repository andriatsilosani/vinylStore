import { Test, TestingModule } from '@nestjs/testing';
import { ReviewController } from '../review.controller';
import { IReviewService } from '../../service/interface/review.interface';
import { ReviewService } from '../../service/review.service';
import { CreateReviewDto } from '../../model/dto/createReview.dto';
import { ReviewDto } from '../../model/dto/review.dto';
import { PaginationReviewDto } from '../../../common/dto/pagination-review.dto';
import { UserEntity } from '../../../user/model/user.entity';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';


describe('ReviewController', () => {
    let controller: ReviewController;
    let reviewService: {
        createReview: jest.Mock;
        getReviews: jest.Mock;
        deleteReview: jest.Mock;
    };

    beforeEach(async () => {
        reviewService = {
            createReview: jest.fn(),
            getReviews: jest.fn(),
            deleteReview: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [ReviewController],
            providers: [
                {
                    provide: IReviewService,
                    useValue: ReviewService,
                },
            ],
        }).overrideGuard(JwtAuthGuard)
        .useValue({ canActivate: jest.fn(() => true) })
        .compile();

        controller = module.get<ReviewController>(ReviewController);
    });

    afterEach(() => jest.clearAllMocks());

    describe('createReview', () => {
        it('should call service and return created review', async () => {
            const dto: CreateReviewDto = {
                vinylId: 'vinyl-123',
                comment: 'Amazing record!',
                score: 10,
            };
            const mockReview = new ReviewDto({
                comment: 'Amazing record!',
                score: 10,
                createdAt: new Date(),
                vinyl: { title: 'Abbey Road', authorName: 'The Beatles' },
                user: { firstName: 'John', lastName: 'Doe' },
            } as any);

            reviewService.createReview.mockResolvedValue(mockReview);

            const result = await controller.createReview('user-123', dto);

            expect(reviewService.createReview).toHaveBeenCalledWith(
                'user-123',
                dto
            );
            expect(result).toEqual(mockReview);
        });
    });

    describe('getReviews', () => {
        it('should return paginated reviews', async () => {
            const vinylId = 'vinyl-123';
            const pagination: PaginationReviewDto = {
                page: 1,
                limit: 10,
                order: 'DESC',
            };

            const mockResponse = {
                items: [
                    new ReviewDto({
                        comment: 'Classic album',
                        score: 9,
                        createdAt: new Date(),
                        vinyl: { title: 'The Wall', authorName: 'Pink Floyd' },
                        user: { firstName: 'Andria', lastName: 'Tsilosani' },
                    } as any),
                ],
                total: 1,
                page: 1,
                limit: 10,
            };

            reviewService.getReviews.mockResolvedValue(mockResponse);

            const result = await controller.getReviews(vinylId, pagination);

            expect(result).toEqual(mockResponse);
            expect(reviewService.getReviews).toHaveBeenCalledWith(
                vinylId,
                pagination
            );
        });
    });

    describe('deleteReview', () => {
        it('should call service and return success message', async () => {
            const reviewId = 'review-123';
            const user = { id: 'user-123' } as UserEntity;
            const response = { message: 'Review deleted successfully' };

            reviewService.deleteReview.mockResolvedValue(response);

            const result = await controller.deleteReview(reviewId, user);

            expect(result).toEqual(response);
            expect(reviewService.deleteReview).toHaveBeenCalledWith(
                reviewId,
                user
            );
        });
    });
});
