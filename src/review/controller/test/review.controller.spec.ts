import { Test, TestingModule } from '@nestjs/testing';
import { ReviewController } from '../review.controller';
import { IReviewService } from '../../service/interface/review.interface';
import { CreateReviewDto } from '../../model/dto/createReview.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UserEntity } from '../../../user/model/user.entity';
import { ReviewDto } from '../../model/dto/review.dto';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ReviewEntity } from '../../model/review.entity';
import { mock } from 'node:test';

describe('ReviewController', () => {
    let controller: ReviewController;
    let mockReviewService: {
        createReview: jest.Mock;
        getReviews: jest.Mock;
        deleteReview: jest.Mock;
    };

    beforeEach(async () => {
        mockReviewService = {
            createReview: jest.fn(),
            getReviews: jest.fn(),
            deleteReview: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [ReviewController],
            providers: [
                {
                    provide: IReviewService,
                    useValue: mockReviewService,
                },
            ],
        })
            .overrideGuard(JwtAuthGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<ReviewController>(ReviewController);
    });

    describe('createReview', () => {
        it('should create a review successfully', async () => {
            const userId = 'user-123';
            const dto: CreateReviewDto = {
                vinylId: 'vinyl-1',
                comment: 'Excellent album!',
                score: 5,
            };
            const mockReviewEntity = {
                id: 'review-1',
                comment: 'Excellent album!',
                score: 5,
                createdAt: new Date(),
                user: {
                    id: 'user-1',
                    firstName: 'John',
                    lastName: 'Doe',
                },
                vinyl: {
                    id: 'vinyl-1',
                    title: 'Dark Side of the Moon',
                    authorName: 'Pink Floyd',
                },
            } as unknown as ReviewEntity;

            const expected = new ReviewDto(mockReviewEntity);

            mockReviewService.createReview.mockResolvedValue(expected);

            const result = await controller.createReview(userId, dto);
            expect(result).toEqual(expected);
            expect(mockReviewService.createReview).toHaveBeenCalledWith(
                userId,
                dto
            );
        });

        it('should throw NotFoundException if user or vinyl not found', async () => {
            const userId = 'user-123';
            const dto: CreateReviewDto = {
                vinylId: 'invalid',
                comment: 'meh',
                score: 2,
            };

            mockReviewService.createReview.mockRejectedValue(
                new NotFoundException('User or Vinyl not found')
            );

            await expect(controller.createReview(userId, dto)).rejects.toThrow(
                NotFoundException
            );
        });
    });

    describe('getReviews', () => {
        it('should return an array of ReviewDto', async () => {
            const vinylId = 'vinyl-1';
            const mockReviewEntity = {
                id: 'review-1',
                comment: 'Excellent album!',
                score: 5,
                createdAt: new Date(),
                user: {
                    id: 'user-1',
                    firstName: 'John',
                    lastName: 'Doe',
                },
                vinyl: {
                    id: 'vinyl-1',
                    title: 'Dark Side of the Moon',
                    authorName: 'Pink Floyd',
                },
            } as unknown as ReviewEntity;

            const reviews = [
                new ReviewDto(mockReviewEntity),
                new ReviewDto(mockReviewEntity),
            ];

            mockReviewService.getReviews.mockResolvedValue(reviews);

            const result = await controller.getReviews(vinylId);
            expect(result).toEqual(reviews);
            expect(mockReviewService.getReviews).toHaveBeenCalledWith(vinylId);
        });
    });

    describe('deleteReview', () => {
        it('should delete a review if user is author or admin', async () => {
            const user: UserEntity = {
                id: 'user-1',
                role: 'ADMIN',
            } as unknown as UserEntity;
            const reviewId = 'rev-1';

            mockReviewService.deleteReview.mockResolvedValue({
                message: 'Review deleted successfully',
            });

            const result = await controller.deleteReview(reviewId, user);
            expect(result).toEqual({ message: 'Review deleted successfully' });
            expect(mockReviewService.deleteReview).toHaveBeenCalledWith(
                reviewId,
                user
            );
        });

        it('should throw ForbiddenException if user not allowed', async () => {
            const user = { id: 'u2', role: 'USER' } as unknown as UserEntity;
            const reviewId = 'rev-1';

            mockReviewService.deleteReview.mockRejectedValue(
                new ForbiddenException('You cannot delete this review')
            );

            await expect(
                controller.deleteReview(reviewId, user)
            ).rejects.toThrow(ForbiddenException);
        });
    });
});
