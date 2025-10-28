import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from '../admin.service';
import { VinylEntity } from '../../../../vinyl/model/vinyl.entity';
import { UserEntity } from '../../../model/user.entity';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateVinylDto } from '../../../../vinyl/model/dto/createVinyl.dto';
import { UpdateVinylDto } from '../../../../vinyl/model/dto/updateVinyl.dto';
import { ILogService } from '../../../../log/service/interface/log.interface';

const mockVinylRepository = () => ({
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
});

const mockUserRepository = () => ({
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
});

describe('AdminService', () => {
    let service: AdminService;
    let vinylRepository: jest.Mocked<Repository<VinylEntity>>;
    let userRepository: jest.Mocked<Repository<UserEntity>>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AdminService,
                {
                    provide: getRepositoryToken(VinylEntity),
                    useFactory: mockVinylRepository,
                },
                {
                    provide: getRepositoryToken(UserEntity),
                    useFactory: mockUserRepository,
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

        service = module.get<AdminService>(AdminService);
        vinylRepository = module.get(getRepositoryToken(VinylEntity));
        userRepository = module.get(getRepositoryToken(UserEntity));
    });

    describe('createVinyl', () => {
        it('should throw BadRequestException if required fields are missing', async () => {
            const dto = {
                title: '',
                authorName: '',
                price: null,
            } as unknown as CreateVinylDto;
            await expect(
                service.createVinyl(dto, 'test-admin-id')
            ).rejects.toThrow(BadRequestException);
        });

        it('should throw if a vinyl with same title exists', async () => {
            vinylRepository.findOne.mockResolvedValueOnce({
                id: '1',
                title: 'Same',
            } as VinylEntity);

            await expect(
                service.createVinyl(
                    {
                        title: 'Same',
                        authorName: 'X',
                        price: 10,
                    } as CreateVinylDto,
                    'test-admin-id'
                )
            ).rejects.toThrow(BadRequestException);
        });

        it('should throw if price is not numeric', async () => {
            vinylRepository.findOne.mockResolvedValueOnce(null);
            await expect(
                service.createVinyl(
                    {
                        title: 'T',
                        authorName: 'A',
                        price: 'abc',
                    } as any,
                    'test-admin-id'
                )
            ).rejects.toThrow(BadRequestException);
        });

        it('should create and return VinylDto when valid', async () => {
            const dto: CreateVinylDto = {
                title: 'OK',
                authorName: 'A',
                price: 20,
            };
            vinylRepository.findOne.mockResolvedValueOnce(null);
            vinylRepository.create.mockReturnValueOnce({
                id: 'v1',
                ...dto,
            } as VinylEntity);
            vinylRepository.save.mockResolvedValueOnce({
                id: 'v1',
                ...dto,
            } as VinylEntity);

            const result = await service.createVinyl(dto, 'test-admin-id');
            expect(result).toHaveProperty('title', 'OK');
            expect(vinylRepository.create).toHaveBeenCalled();
            expect(vinylRepository.save).toHaveBeenCalled();
        });
    });

    describe('updateVinyl', () => {
        it('should throw NotFoundException if vinyl not found', async () => {
            vinylRepository.findOne.mockResolvedValueOnce(null);
            await expect(
                service.updateVinyl(
                    'bad-id',
                    {} as UpdateVinylDto,
                    'test-admin-id'
                )
            ).rejects.toThrow(NotFoundException);
        });

        it('should update and return VinylDto when found', async () => {
            const vinyl = { id: 'v1', title: 'Old', price: 10 } as VinylEntity;
            vinylRepository.findOne.mockResolvedValueOnce(vinyl);
            vinylRepository.save.mockResolvedValueOnce({
                ...vinyl,
                title: 'New',
            });

            const result = await service.updateVinyl(
                'v1',
                { title: 'New' },
                'test-admin-id'
            );
            expect(result).toHaveProperty('title', 'New');
            expect(vinylRepository.save).toHaveBeenCalledWith({
                ...vinyl,
                title: 'New',
            });
        });
    });

    describe('deleteVinyl', () => {
        it('should throw NotFoundException if vinyl not found', async () => {
            vinylRepository.findOne.mockResolvedValueOnce(null);
            await expect(
                service.deleteVinyl('not-found', 'test-admin-id')
            ).rejects.toThrow(NotFoundException);
        });

        it('should remove and return success message', async () => {
            const vinyl = { id: 'v1', title: 'X' } as VinylEntity;
            vinylRepository.findOne.mockResolvedValueOnce(vinyl);
            vinylRepository.remove.mockResolvedValueOnce(vinyl);

            const result = await service.deleteVinyl('v1', 'test-admin-id');
            expect(result).toEqual({ message: 'Vinyl Removed Successfully' });
            expect(vinylRepository.remove).toHaveBeenCalledWith(vinyl);
        });
    });

    describe('getAllUsers', () => {
        it('should return mapped UserDto[]', async () => {
            const users = [
                { id: 'u1', firstName: 'A' },
                { id: 'u2', firstName: 'B' },
            ] as UserEntity[];
            userRepository.find.mockResolvedValueOnce(users);

            const result = await service.getAllUsers();
            expect(result.length).toBe(2);
            expect(userRepository.find).toHaveBeenCalledWith({
                relations: ['reviews', 'purchasedVinyls'],
            });
        });
    });

    describe('deleteUser', () => {
        it('should throw NotFoundException if user not found', async () => {
            userRepository.findOne.mockResolvedValueOnce(null);
            await expect(
                service.deleteUser('404', 'test-admin-id')
            ).rejects.toThrow(NotFoundException);
        });

        it('should remove user and return message', async () => {
            const user = { id: 'u1' } as UserEntity;
            userRepository.findOne.mockResolvedValueOnce(user);
            userRepository.remove.mockResolvedValueOnce(user);

            const result = await service.deleteUser('u1', 'test-admin-id');
            expect(result).toEqual({ message: 'Profile deleted successfully' });
            expect(userRepository.remove).toHaveBeenCalledWith(user);
        });
    });
});
