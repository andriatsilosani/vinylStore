import { Test, TestingModule } from '@nestjs/testing';
import { VinylController } from '../vinyl.controller';
import { IVinylService } from '../../service/interface/IVinylService.interface';
import { VinylDto } from '../../model/dto/vinyl.dto';
import { CreateVinylDto } from '../../model/dto/createVinyl.dto';
import { UpdateVinylDto } from '../../model/dto/updateVinyl.dto';
import { BadRequestException, ExecutionContext } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

class MockJwtAuthGuard {
    canActivate(context: ExecutionContext) {
        return true;
    }
}

describe('VinylController', () => {
    let controller: VinylController;
    let service: IVinylService;

    const mockVinyl: VinylDto = {
        title: 'Abbey Road',
        authorName: 'The Beatles',
        description: 'Classic vinyl',
        price: 29.99,
        image: 'cover.jpg',
        averageScore: 4.8,
        createdAt: new Date(),
    };

    const mockVinylService = {
        findAll: jest.fn().mockResolvedValue([mockVinyl]),
        findOne: jest.fn().mockResolvedValue(mockVinyl),
        createVinyl: jest.fn().mockResolvedValue(mockVinyl),
        updateVinyl: jest
            .fn()
            .mockResolvedValue({ ...mockVinyl, title: 'Updated Title' }),
        deleteVinyl: jest
            .fn()
            .mockResolvedValue({ message: 'Vinyl deleted successfully' }),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [VinylController],
            providers: [{ provide: IVinylService, useValue: mockVinylService }],
        })
            .overrideGuard(JwtAuthGuard)
            .useClass(MockJwtAuthGuard)
            .compile();

        controller = module.get<VinylController>(VinylController);
        service = module.get<IVinylService>(IVinylService);
    });

    afterEach(() => jest.clearAllMocks());

    it('should return all vinyls', async () => {
        const mockPagination = {
            page: 1,
            limit: 10,
            sortBy: 'title' as 'title',
            order: 'ASC' as 'ASC' | 'DESC',
        };
        const result = await controller.getAll(mockPagination);
        expect(result).toEqual([mockVinyl]);
        expect(service.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return one vinyl by id', async () => {
        const id = 'uuid-123';
        const result = await controller.getOne(id);
        expect(result).toEqual(mockVinyl);
        expect(service.findOne).toHaveBeenCalledWith(id);
    });

    it('should create a new vinyl', async () => {
        const dto: CreateVinylDto = {
            title: 'Abbey Road',
            authorName: 'The Beatles',
            price: 29.99,
        };

        const result = await controller.createVinyl(dto, 'test-user-id');
        expect(result).toEqual(mockVinyl);
        expect(service.createVinyl).toHaveBeenCalledWith(dto, 'test-user-id');
    });

    it('should update a vinyl', async () => {
        const id = 'uuid-123';
        const dto: UpdateVinylDto = { title: 'Updated Title' };

        const result = await controller.updateVinyl(id, dto, 'test-user-id');
        expect(result.title).toBe('Updated Title');
        expect(service.updateVinyl).toHaveBeenCalledWith(
            id,
            dto,
            'test-user-id'
        );
    });

    it('should throw BadRequestException when no fields provided for update', async () => {
        const id = 'uuid-123';
        const dto: UpdateVinylDto = {};

        mockVinylService.updateVinyl.mockRejectedValueOnce(
            new BadRequestException('No fields provided for update')
        );

        await expect(
            controller.updateVinyl(id, dto, 'test-user-id')
        ).rejects.toThrow(BadRequestException);
    });

    it('should delete a vinyl', async () => {
        const id = 'uuid-123';

        const result = await controller.deleteVinyl(id, 'test-user-id');
        expect(result).toEqual({ message: 'Vinyl deleted successfully' });
        expect(service.deleteVinyl).toHaveBeenCalledWith(id, 'test-user-id');
    });
});
