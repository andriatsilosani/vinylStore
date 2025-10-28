import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { VinylService } from '../vinyl.service';
import { VinylRepository } from '../../repository/vinyl.repository';
import { ILogService } from '../../../log/service/interface/log.interface';
import { CreateVinylDto } from '../../model/dto/createVinyl.dto';
import { VinylEntity } from '../../model/vinyl.entity';
import { VinylDto } from '../../model/dto/vinyl.dto';
import { UpdateVinylDto } from '../../model/dto/updateVinyl.dto';

describe('VinylService', () => {
    let service: VinylService;
    let vinylRepository: jest.Mocked<VinylRepository>;
    let logService: { createLog: jest.Mock };

    beforeEach(async () => {
        vinylRepository = {
            findAndCount: jest.fn(),
            findOneBy: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            remove: jest.fn(),
            createQueryBuilder: jest.fn(),
        } as any;

        logService = { createLog: jest.fn() };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                VinylService,
                { provide: VinylRepository, useValue: vinylRepository },
                { provide: ILogService, useValue: logService },
            ],
        }).compile();

        service = module.get<VinylService>(VinylService);
    });

    afterEach(() => jest.clearAllMocks());

    it('should return paginated vinyls with reviews', async () => {
        const vinyl = {
            id: '1',
            title: 'Test Vinyl',
            authorName: 'Pink Floyd',
            price: 25,
            reviews: [
                {
                    comment: 'Excellent sound',
                    score: 10,
                    user: { firstName: 'Andria', lastName: 'Tsilosani' },
                },
            ],
        } as any;

        vinylRepository.findAndCount.mockResolvedValueOnce([[vinyl], 1]);

        const result = await service.findAll({
            page: 1,
            limit: 10,
            sortBy: 'title',
            order: 'ASC',
        });

        expect(result.items[0]).toMatchObject({
            id: '1',
            title: 'Test Vinyl',
            firstReviewComment: 'Excellent sound',
            firstReviewUser: 'Andria Tsilosani',
            averageScore: 10,
        });
        expect(result.total).toBe(1);
    });

    it('should find vinyl by id', async () => {
        const vinyl = { id: '1', title: 'Wish You Were Here' } as VinylEntity;
        vinylRepository.findOneBy.mockResolvedValueOnce(vinyl);

        const result = await service.findOne('1');
        expect(result).toEqual(vinyl);
    });

    it('should throw NotFoundException if vinyl not found', async () => {
        vinylRepository.findOneBy.mockResolvedValueOnce(null);

        await expect(service.findOne('missing-id')).rejects.toThrow(
            NotFoundException
        );
    });

    it('should create vinyl successfully', async () => {
        const dto: CreateVinylDto = {
            title: 'The Wall',
            authorName: 'Pink Floyd',
            price: 29.99,
            description: 'Classic album',
            image: 'wall.jpg',
        };

        vinylRepository.findOne.mockResolvedValueOnce(null);
        vinylRepository.create.mockReturnValueOnce(dto as any);
        vinylRepository.save.mockResolvedValueOnce({
            id: 'uuid-123',
            ...dto,
        } as any);

        const result = await service.createVinyl(dto, 'user-1');

        expect(vinylRepository.create).toHaveBeenCalledWith(
            expect.objectContaining(dto)
        );
        expect(vinylRepository.save).toHaveBeenCalled();
        expect(logService.createLog).toHaveBeenCalledWith(
            'Vinyl',
            'create',
            'user-1',
            expect.objectContaining({
                result: { id: 'uuid-123', title: 'The Wall' },
            })
        );
        expect(result).toBeInstanceOf(VinylDto);
    });

    it('should throw BadRequestException for missing required fields', async () => {
        const dto: any = { title: '', authorName: '', price: null };

        await expect(service.createVinyl(dto, 'user-1')).rejects.toThrow(
            BadRequestException
        );
    });

    it('should throw BadRequestException if title already exists', async () => {
        const dto: CreateVinylDto = {
            title: 'The Wall',
            authorName: 'Pink Floyd',
            price: 29.99,
        };
        vinylRepository.findOne.mockResolvedValueOnce({
            id: 'existing',
        } as any);

        await expect(service.createVinyl(dto, 'user-1')).rejects.toThrow(
            BadRequestException
        );
    });

    it('should throw BadRequestException if price is invalid', async () => {
        const dto: any = {
            title: 'Animals',
            authorName: 'Pink Floyd',
            price: 'not-a-number',
        };
        vinylRepository.findOne.mockResolvedValueOnce(null);

        await expect(service.createVinyl(dto, 'user-1')).rejects.toThrow(
            BadRequestException
        );
    });

    it('should update an existing vinyl', async () => {
        const existing = { id: '1', title: 'Old Title' } as VinylEntity;
        const dto: UpdateVinylDto = { title: 'New Title', price: 33 };

        vinylRepository.findOneBy.mockResolvedValueOnce(existing);
        vinylRepository.save.mockResolvedValueOnce({ ...existing, ...dto });

        const result = await service.updateVinyl('1', dto, 'user-1');

        expect(result).toBeInstanceOf(VinylDto);
        expect(logService.createLog).toHaveBeenCalledWith(
            'Vinyl',
            'update',
            'user-1',
            expect.objectContaining({
                result: { id: '1' },
            })
        );
    });

    it('should throw NotFoundException when updating missing vinyl', async () => {
        vinylRepository.findOneBy.mockResolvedValueOnce(null);
        await expect(
            service.updateVinyl('missing', { title: 'test' }, 'user-1')
        ).rejects.toThrow(NotFoundException);
    });

    it('should delete vinyl successfully', async () => {
        const vinyl = { id: '1', title: 'Delete Me' } as VinylEntity;
        vinylRepository.findOneBy.mockResolvedValueOnce(vinyl);

        const result = await service.deleteVinyl('1', 'user-1');

        expect(vinylRepository.remove).toHaveBeenCalledWith(vinyl);
        expect(result).toEqual({ message: 'Vinyl Removed Successfully' });
    });

    it('should throw NotFoundException when deleting missing vinyl', async () => {
        vinylRepository.findOneBy.mockResolvedValueOnce(null);
        await expect(service.deleteVinyl('nope', 'user-1')).rejects.toThrow(
            NotFoundException
        );
    });
});
