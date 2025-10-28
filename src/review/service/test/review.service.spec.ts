import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { ReviewService } from '../review.service';
import { ReviewEntity } from '../../model/review.entity';
import { VinylEntity } from '../../../vinyl/model/vinyl.entity';
import { UserEntity } from '../../../user/model/user.entity';
import { ILogService } from '../../../log/service/interface/log.interface';
import { CreateReviewDto } from '../../model/dto/createReview.dto';
import { UserRole } from '../../../user/types/user.type';

describe('ReviewService', () => {
    let service: ReviewService;
    let reviewRepo: jest.Mocked<Repository<ReviewEntity>>;
    let vinylRepo: jest.Mocked<Repository<VinylEntity>>;
    let userRepo: jest.Mocked<Repository<UserEntity>>;

    const mockLogService = {
        createLog: jest.fn(),
    };

    const mockReviewRepository = {
        findAndCount: jest.fn(),
        findOne: jest.fn(),
        find: jest.fn(),
        save: jest.fn(),
        remove: jest.fn(),
        create: jest.fn(),
    };

    const mockVinylRepository = {
        findOne: jest.fn(),
        save: jest.fn(),
    };

    const mockUserRepository = {
        findOne: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ReviewService,
                {
                    provide: getRepositoryToken(ReviewEntity),
                    useValue: mockReviewRepository,
                },
                {
                    provide: getRepositoryToken(VinylEntity),
                    useValue: mockVinylRepository,
                },
                {
                    provide: getRepositoryToken(UserEntity),
                    useValue: mockUserRepository,
                },
                { provide: ILogService, useValue: mockLogService },
            ],
        }).compile();

        service = module.get<ReviewService>(ReviewService);
        reviewRepo = module.get(getRepositoryToken(ReviewEntity));
        vinylRepo = module.get(getRepositoryToken(VinylEntity));
        userRepo = module.get(getRepositoryToken(UserEntity));
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('createReview', () => {
        it('should create and return a review', async () => {
            const dto: CreateReviewDto = {
                vinylId: 'v1',
                comment: 'Great',
                score: 9,
            };
            const user = { id: 'u1' } as UserEntity;
            const vinyl = { id: 'v1', reviews: [] } as unknown as VinylEntity;
            const saved = {
                id: 'r1',
                comment: 'Great',
                score: 9,
                user,
                vinyl,
            } as ReviewEntity;

            userRepo.findOne.mockResolvedValue(user);
            vinylRepo.findOne.mockResolvedValue(vinyl);
            reviewRepo.create.mockReturnValue(saved);
            reviewRepo.save.mockResolvedValue(saved);
            reviewRepo.find.mockResolvedValue([saved]);
            vinylRepo.save.mockResolvedValue(vinyl);

            const result = await service.createReview('u1', dto);
            expect(result).toMatchObject({ comment: 'Great', score: 9 });
            expect(mockLogService.createLog).toHaveBeenCalled();
        });

        it('should throw NotFoundException if user or vinyl not found', async () => {
            userRepo.findOne.mockResolvedValue(null);
            const dto: CreateReviewDto = {
                vinylId: 'v1',
                comment: 'test',
                score: 7,
            };
            await expect(service.createReview('u1', dto)).rejects.toThrow(
                NotFoundException
            );
        });
    });

    describe('getReviews', () => {
        it('should return list of ReviewDto', async () => {
            const vinylId = 'v1';
            const mockReviews = [
                {
                    id: 'r1',
                    comment: 'Good',
                    score: 8,
                    vinyl: { id: vinylId },
                    user: { id: 'u1' },
                },
            ] as ReviewEntity[];
            reviewRepo.findAndCount.mockResolvedValue([mockReviews, 1]);

            const result = await service.getReviews(vinylId, {
                page: 1,
                limit: 10,
                order: 'ASC'
            });
            expect(result.total).toBe(1);
            expect(result.items[0]).toMatchObject({
                comment: 'Good',
                score: 8,
            });
        });
    });

    describe('deleteReview', () => {
        it('should allow admin to delete review', async () => {
            const review = { id: 'r1', user: { id: 'u2' } } as ReviewEntity;
            const user = { id: 'u1', role: UserRole.ADMIN } as UserEntity;

            reviewRepo.findOne.mockResolvedValue(review);
            reviewRepo.remove.mockResolvedValue(undefined as any);

            const result = await service.deleteReview('r1', user);
            expect(result.message).toBe('Review deleted successfully');
            expect(mockLogService.createLog).toHaveBeenCalled();
        });

        it('should throw ForbiddenException if not author or admin', async () => {
            const review = { id: 'r1', user: { id: 'u2' } } as ReviewEntity;
            const user = { id: 'u1', role: UserRole.CLIENT } as UserEntity;

            reviewRepo.findOne.mockResolvedValue(review);

            await expect(service.deleteReview('r1', user)).rejects.toThrow(
                ForbiddenException
            );
        });
    });
});
