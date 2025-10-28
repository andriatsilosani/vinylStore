import { Test, TestingModule } from '@nestjs/testing';
import { ReviewService } from '../review.service';
import { Repository } from 'typeorm';
import { ReviewEntity } from '../../model/review.entity';
import { VinylEntity } from '../../../vinyl/model/vinyl.entity';
import { UserEntity } from '../../../user/model/user.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { CreateReviewDto } from '../../model/dto/createReview.dto';
import { UserRole } from '../../../user/types/user.type';
import { ILogService } from '../../../log/service/interface/log.interface';

describe('ReviewService', () => {
    let service: ReviewService;
    let reviewRepo: jest.Mocked<Repository<ReviewEntity>>;
    let vinylRepo: jest.Mocked<Repository<VinylEntity>>;
    let userRepo: jest.Mocked<Repository<UserEntity>>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ReviewService,
                {
                    provide: getRepositoryToken(ReviewEntity),
                    useValue: {
                        create: jest.fn(),
                        save: jest.fn(),
                        find: jest.fn(),
                        findOne: jest.fn(),
                        remove: jest.fn(),
                    },
                },
                {
                    provide: getRepositoryToken(VinylEntity),
                    useValue: {
                        findOne: jest.fn(),
                        save: jest.fn(),
                    },
                },
                {
                    provide: getRepositoryToken(UserEntity),
                    useValue: {
                        findOne: jest.fn(),
                    },
                },
                {
                    provide: ILogService, 
                    useValue: {
                      createLog: jest.fn(),
                      findAll: jest.fn(),
                    },
                  },
            ],
        }).compile();

        service = module.get(ReviewService);
        reviewRepo = module.get(getRepositoryToken(ReviewEntity));
        vinylRepo = module.get(getRepositoryToken(VinylEntity));
        userRepo = module.get(getRepositoryToken(UserEntity));
    });

    describe('createReview', () => {
        it('should create and return a review', async () => {
            const user = { id: 'u1' } as UserEntity;
            const vinyl = { id: 'v1', reviews: [] } as unknown as VinylEntity;
            const dto: CreateReviewDto = {
                vinylId: 'v1',
                comment: 'Amazing record!',
                score: 5,
            };

            userRepo.findOne.mockResolvedValue(user);
            vinylRepo.findOne.mockResolvedValue(vinyl);
            reviewRepo.create.mockReturnValue({
                ...dto,
                user,
                vinyl,
            } as unknown as ReviewEntity);
            reviewRepo.save.mockResolvedValue({
                id: 'r1',
                ...dto,
                user,
                vinyl,
                createdAt: new Date(),
            } as ReviewEntity);
            reviewRepo.find.mockResolvedValue([
                { score: 5 },
                { score: 4 },
            ] as ReviewEntity[]);

            vinylRepo.save.mockResolvedValue({
                ...vinyl,
                averageScore: 4.5,
            });

            const result = await service.createReview('u1', dto);

            expect(userRepo.findOne).toHaveBeenCalledWith({
                where: { id: 'u1' },
            });
            expect(vinylRepo.findOne).toHaveBeenCalledWith({
                where: { id: 'v1' },
                relations: ['reviews'],
            });
            expect(reviewRepo.create).toHaveBeenCalled();
            expect(reviewRepo.save).toHaveBeenCalled();
            expect(vinylRepo.save).toHaveBeenCalledWith({
                ...vinyl,
                averageScore: 4.5,
            });

            expect(result).toHaveProperty('score', 5);
            expect(result).toHaveProperty('comment', 'Amazing record!');
        });

        it('should throw NotFoundException if user or vinyl not found', async () => {
            userRepo.findOne.mockResolvedValue(null);
            const dto: CreateReviewDto = {
                vinylId: 'v1',
                comment: 'test',
                score: 4,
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
                    comment: 'nice',
                    score: 4,
                    createdAt: new Date(),
                    vinyl: { title: 'Album', authorName: 'Artist' },
                    user: { firstName: 'John', lastName: 'Doe' },
                },
            ] as ReviewEntity[];

            reviewRepo.find.mockResolvedValue(mockReviews);

            const result = await service.getReviews(vinylId);

            expect(reviewRepo.find).toHaveBeenCalledWith({
                where: { vinyl: { id: vinylId } },
                relations: ['vinyl', 'vinyl.owner', 'user'],
                order: { createdAt: 'DESC' },
            });
            expect(result).toHaveLength(1);
            expect(result[0]).toHaveProperty('score', 4);
        });
    });

    describe('deleteReview', () => {
        it('should allow admin to delete review', async () => {
            const user = { id: 'u1', role: UserRole.ADMIN } as UserEntity;
            const review = { id: 'r1', user: { id: 'u2' } } as ReviewEntity;

            reviewRepo.findOne.mockResolvedValue(review);
            reviewRepo.remove.mockResolvedValue(undefined as any);

            const result = await service.deleteReview('r1', user);

            expect(reviewRepo.findOne).toHaveBeenCalledWith({
                where: { id: 'r1' },
                relations: ['user'],
            });
            expect(reviewRepo.remove).toHaveBeenCalledWith(review);
            expect(result).toEqual({ message: 'Review deleted successfully' });
        });

        it('should throw ForbiddenException if user is not author or admin', async () => {
            const user = { id: 'u1', role: UserRole.CLIENT } as UserEntity;
            const review = { id: 'r1', user: { id: 'u2' } } as ReviewEntity;

            reviewRepo.findOne.mockResolvedValue(review);

            await expect(service.deleteReview('r1', user)).rejects.toThrow(
                ForbiddenException
            );
        });

        it('should throw NotFoundException if review not found', async () => {
            reviewRepo.findOne.mockResolvedValue(null);
            const user = { id: 'u1', role: UserRole.ADMIN } as UserEntity;

            await expect(service.deleteReview('r1', user)).rejects.toThrow(
                NotFoundException
            );
        });
    });
});
