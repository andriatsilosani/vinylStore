import { Test, TestingModule } from '@nestjs/testing';
import { VinylService } from '../vinyl.service';
import { VinylEntity } from '../../model/vinyl.entity';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateVinylDto } from '../../model/dto/createVinyl.dto';
import { UpdateVinylDto } from '../../model/dto/updateVinyl.dto';
import { VinylDto } from '../../model/dto/vinyl.dto';
import { UserEntity } from '../../../user/model/user.entity';
import { ILogService } from '../../../log/service/interface/log.interface';
import { VinylRepository } from '../../repository/vinyl.repository';

describe('VinylService', () => {
    let service: VinylService;
    let repository: jest.Mocked<VinylRepository>;
    let logService: ILogService;

    const mockUser: Partial<UserEntity> = {
        id: 'user-123',
        firstName: 'Andria',
        lastName: 'Tsilosani',
        email: 'andria@example.com',
        password: 'hashed',
    };

    const mockVinylEntity: VinylEntity = {
        id: 'uuid-123',
        title: 'Test Album',
        authorName: 'Test Author',
        description: 'Some desc',
        price: 10.99,
        image: 'img.png',
        averageScore: 4.5,
        createdAt: new Date(),
        owner: mockUser,
        reviews: [],
        purchasedBy: [],
    } as unknown as VinylEntity;

    const mockLogService = {
        createLog: jest.fn().mockResolvedValue(undefined),
        findAll: jest.fn().mockResolvedValue([]),
    };

    beforeEach(async () => {
        const mockRepo = {
            find: jest.fn(),
            findOne: jest.fn(),
            findOneBy: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            remove: jest.fn(),
            findAllWithFirstReview: jest.fn(), 
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                VinylService,
                {
                    provide: VinylRepository,
                    useValue: mockRepo,
                },
                {
                    provide: ILogService,
                    useValue: mockLogService,
                },
            ],
        }).compile();

        service = module.get<VinylService>(VinylService);
        repository = module.get(VinylRepository); 
        logService = module.get<ILogService>(ILogService);
    });

    afterEach(() => jest.clearAllMocks());

    it('should return all vinyls', async () => {
        repository.findAllWithFirstReview.mockResolvedValue([mockVinylEntity]);
        const result = await service.findAll();
        expect(result).toHaveLength(1);
        expect(repository.findAllWithFirstReview).toHaveBeenCalledTimes(1);
    });

    it('should return one vinyl by id', async () => {
        repository.findOneBy.mockResolvedValue(mockVinylEntity);
        const result = await service.findOne('uuid-123');
        expect(result).toEqual(mockVinylEntity);
        expect(repository.findOneBy).toHaveBeenCalledWith({ id: 'uuid-123' });
    });

    it('should throw NotFoundException if vinyl not found', async () => {
        repository.findOneBy.mockResolvedValue(null);
        await expect(service.findOne('missing')).rejects.toThrow(
            NotFoundException
        );
    });

    it('should create and save a new vinyl', async () => {
        const dto: CreateVinylDto = {
            title: 'New Vinyl',
            authorName: 'Artist',
            price: 25.5,
            description: 'A test vinyl',
            image: 'img.jpg',
        };

        repository.findOne.mockResolvedValue(null);
        repository.create.mockReturnValue(mockVinylEntity);
        repository.save.mockResolvedValue(mockVinylEntity);

        const result = await service.createVinyl(dto, 'test-user-id');
        expect(result).toBeInstanceOf(VinylDto);
        expect(repository.create).toHaveBeenCalled();
        expect(repository.save).toHaveBeenCalled();
        expect(logService.createLog).toHaveBeenCalledWith(
            'Vinyl',
            'create',
            'test-user-id',
            expect.any(Object)
        );
    });

    it('should throw BadRequestException if missing required fields', async () => {
        const dto: any = { title: '', authorName: '', price: null };
        await expect(service.createVinyl(dto, 'test-user-id')).rejects.toThrow(
            BadRequestException
        );
    });

    it('should throw BadRequestException if duplicate title exists', async () => {
        const dto: CreateVinylDto = {
            title: 'Abbey Road',
            authorName: 'The Beatles',
            price: 29.99,
        };
        repository.findOne.mockResolvedValue(mockVinylEntity);
        await expect(service.createVinyl(dto, 'test-user-id')).rejects.toThrow(
            BadRequestException
        );
    });

    it('should update an existing vinyl', async () => {
        const dto: UpdateVinylDto = { title: 'Updated Title', price: 20 };
        repository.findOneBy.mockResolvedValue(mockVinylEntity);
        repository.save.mockResolvedValue({ ...mockVinylEntity, ...dto });

        const result = await service.updateVinyl(
            'uuid-123',
            dto,
            'test-user-id'
        );
        expect(result).toBeInstanceOf(VinylDto);
        expect(repository.save).toHaveBeenCalled();
        expect(logService.createLog).toHaveBeenCalledWith(
            'Vinyl',
            'update',
            'test-user-id',
            expect.any(Object)
        );
    });

    it('should throw NotFoundException when updating a missing vinyl', async () => {
        repository.findOneBy.mockResolvedValue(null);
        await expect(
            service.updateVinyl('missing', {}, 'test-user-id')
        ).rejects.toThrow(NotFoundException);
    });

    it('should delete an vinyl and return confirmation message', async () => {
        repository.findOneBy.mockResolvedValue(mockVinylEntity);
        repository.remove.mockResolvedValue(mockVinylEntity);

        const result = await service.deleteVinyl('uuid-123', 'test-user-id');
        expect(result).toEqual({ message: 'Vinyl Removed Successfully' });
        expect(repository.remove).toHaveBeenCalledWith(mockVinylEntity);
        expect(logService.createLog).toHaveBeenCalledWith(
            'Vinyl',
            'delete',
            'test-user-id',
            expect.any(Object)
        );
    });

    it('should throw NotFoundException when deleting a missing vinyl', async () => {
        repository.findOneBy.mockResolvedValue(null);
        await expect(
            service.deleteVinyl('missing', 'test-user-id')
        ).rejects.toThrow(NotFoundException);
    });
});
