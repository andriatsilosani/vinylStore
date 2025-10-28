import { Test, TestingModule } from '@nestjs/testing';
import { ClientService } from '../client.service';
import { Repository } from 'typeorm';
import { UserEntity } from '../../../model/user.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { UserDto } from '../../../model/dto/user.dto';
import { UpdateUserDto } from '../../../model/dto/user/updateUser.dto';
import { ILogService } from '../../../../log/service/interface/log.interface';

const mockUserRepository = () => ({
    findOne: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
});

describe('ClientService', () => {
    let service: ClientService;
    let userRepository: jest.Mocked<Repository<UserEntity>>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ClientService,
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

        service = module.get<ClientService>(ClientService);
        userRepository = module.get(getRepositoryToken(UserEntity));
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('getProfile', () => {
        it('should return a UserDto when user exists', async () => {
            const user = {
                id: '1',
                firstName: 'John',
                lastName: 'Doe',
            } as UserEntity;
            userRepository.findOne.mockResolvedValue(user);

            const result = await service.getProfile('1');

            expect(result).toBeInstanceOf(UserDto);
            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { id: '1' },
                relations: ['reviews', 'purchasedVinyls'],
            });
        });

        it('should throw NotFoundException when user not found', async () => {
            userRepository.findOne.mockResolvedValue(null);

            await expect(service.getProfile('1')).rejects.toThrow(
                NotFoundException
            );
        });
    });

    describe('updateProfile', () => {
        it('should update user and return UserDto', async () => {
            const user = {
                id: '1',
                firstName: 'Old',
                lastName: 'Name',
            } as UserEntity;
            const dto: UpdateUserDto = { firstName: 'New', lastName: 'Name' };
            const savedUser = { ...user, ...dto } as unknown as UserEntity;

            userRepository.findOne.mockResolvedValue(user);
            userRepository.save.mockResolvedValue(savedUser);

            const result = await service.updateProfile('1', dto);

            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { id: '1' },
            });
            expect(userRepository.save).toHaveBeenCalledWith({
                ...user,
                ...dto,
            });
            expect(result).toBeInstanceOf(UserDto);
        });

        it('should throw NotFoundException when user not found', async () => {
            userRepository.findOne.mockResolvedValue(null);

            await expect(
                service.updateProfile('1', { firstName: 'A' })
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe('deleteProfile', () => {
        it('should delete user successfully', async () => {
            const user = { id: '1' } as UserEntity;
            userRepository.findOne.mockResolvedValue(user);
            userRepository.remove.mockResolvedValue(user);

            const result = await service.deleteProfile('1');

            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { id: '1' },
            });
            expect(userRepository.remove).toHaveBeenCalledWith(user);
            expect(result).toEqual({ message: 'Profile deleted successfully' });
        });

        it('should throw NotFoundException when user not found', async () => {
            userRepository.findOne.mockResolvedValue(null);

            await expect(service.deleteProfile('1')).rejects.toThrow(
                NotFoundException
            );
        });
    });
});
