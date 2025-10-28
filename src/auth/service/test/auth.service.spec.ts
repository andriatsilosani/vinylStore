import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../auth.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserEntity } from '../../../user/model/user.entity';
import { Repository } from 'typeorm';
import {
    BadRequestException,
    ConflictException,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { IGoogleUser } from '../../types/auth.type';
import { JwtService } from '@nestjs/jwt';
import { ILogService } from '../../../log/service/interface/log.interface';

describe('AuthService', () => {
    let service: AuthService;
    let userRepository: jest.Mocked<Repository<UserEntity>>;
    let jwtService: jest.Mocked<JwtService>;
    let logService: ILogService;

    const mockUser: UserEntity = {
        id: '1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'hashedpw',
        role: 'client',
        createdAt: new Date(),
        updatedAt: new Date(),
        avatar: 'avatar.png',
        googleId: 'google-id',
        vinyls: [],
        reviews: [],
        purchasedVinyls: [],
        hashPassword: async () => {},
    } as unknown as UserEntity;

    const mockLogService = {
        createLog: jest.fn().mockResolvedValue(undefined),
        findAll: jest.fn().mockResolvedValue([]),
    };

    beforeEach(async () => {
        userRepository = {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
        } as unknown as jest.Mocked<Repository<UserEntity>>;

        jwtService = {
            sign: jest.fn(),
            decode: jest.fn(),
            verify: jest.fn(),
        } as unknown as jest.Mocked<JwtService>;

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                {
                    provide: getRepositoryToken(UserEntity),
                    useValue: userRepository,
                },
                {
                    provide: JwtService,
                    useValue: jwtService,
                },
                {
                    provide: ILogService,
                    useValue: mockLogService,
                },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        logService = module.get<ILogService>(ILogService);
        process.env.JWT_SECRET = 'test_secret';
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('registerUser', () => {
        it('should throw BadRequestException if required fields are missing', async () => {
            const dto: any = {
                firstName: '',
                lastName: '',
                email: '',
                password: '',
            };
            await expect(service.registerUser(dto)).rejects.toThrow(
                BadRequestException
            );
        });

        it('should throw ConflictException if user already exists', async () => {
            userRepository.findOne.mockResolvedValue({
                id: 1,
            } as unknown as UserEntity);
            const dto = {
                firstName: 'Andria',
                lastName: 'Tsilosani',
                email: 'andria@example.com',
                password: '123456',
            };
            await expect(service.registerUser(dto)).rejects.toThrow(
                ConflictException
            );
        });

        it('should create and save new user successfully', async () => {
            const dto = {
                firstName: 'Andria',
                lastName: 'Tsilosani',
                email: 'andria@example.com',
                password: '123456',
                avatar: undefined,
            };

            userRepository.findOne.mockResolvedValue(null);
            userRepository.create.mockReturnValue(dto as unknown as UserEntity);
            userRepository.save.mockResolvedValue({
                id: 'uuid',
                ...dto,
            } as unknown as UserEntity);

            const result = await service.registerUser(dto);
            expect(userRepository.save).toHaveBeenCalled();
            expect(result.email).toBe(dto.email);
            expect(logService.createLog).toHaveBeenCalledWith(
                'Auth',
                'create',
                'uuid',
                expect.objectContaining({
                    body: expect.any(Object),
                    result: expect.any(Object),
                })
            );
        });

        it('should throw InternalServerErrorException on save failure', async () => {
            const dto = {
                firstName: 'Andria',
                lastName: 'Tsilosani',
                email: 'andria@example.com',
                password: '123456',
            };

            userRepository.findOne.mockResolvedValue(null);
            userRepository.create.mockReturnValue(dto as UserEntity);
            userRepository.save.mockRejectedValue(new Error('DB error'));

            await expect(service.registerUser(dto)).rejects.toThrow(
                InternalServerErrorException
            );
        });
    });

    describe('loginUser', () => {
        it('should throw NotFoundException if user not found', async () => {
            userRepository.findOne.mockResolvedValue(null);
            const dto = { email: 'notfound@example.com', password: 'test' };
            await expect(service.loginUser(dto)).rejects.toThrow(
                NotFoundException
            );
        });

        it('should throw InternalServerErrorException if JWT_SECRET missing', async () => {
            delete process.env.JWT_SECRET;
            userRepository.findOne.mockResolvedValue({
                id: 'uuid',
                email: 'a@b.com',
            } as UserEntity);
            const dto = { email: 'a@b.com', password: 'test' };
            await expect(service.loginUser(dto)).rejects.toThrow(
                InternalServerErrorException
            );
        });

        it('should return token when credentials are valid', async () => {
            userRepository.findOne.mockResolvedValue({
                id: 'uuid',
                email: 'a@b.com',
            } as UserEntity);

            const signSpy = jest
                .spyOn(jwt as any, 'sign')
                .mockReturnValue('mock.jwt.token');

            const dto = { email: 'a@b.com', password: 'test' };
            const result = await service.loginUser(dto);

            expect(signSpy).toHaveBeenCalled();
            expect(result).toEqual({ token: 'mock.jwt.token' });
            expect(logService.createLog).toHaveBeenCalledWith(
                'Auth',
                'update',
                'uuid',
                expect.objectContaining({
                    body: expect.any(Object),
                    result: expect.any(Object),
                })
            );
        });
    });

    describe('logout', () => {
        it('should add token to blacklist and return message', async () => {
            const token = 'mock.jwt.token';
            const decoded = { id: 'user-123', email: 'test@test.com' };
            jwtService.decode.mockReturnValue(decoded);

            const result = await service.logout(token);

            expect(result).toEqual({
                message: 'You have been logged out successfully',
            });
            expect(service.isTokenBlacklisted(token)).toBe(true);
            expect(jwtService.decode).toHaveBeenCalledWith(token);
            expect(logService.createLog).toHaveBeenCalledWith(
                'Auth',
                'update',
                'user-123',
                expect.objectContaining({
                    result: expect.any(Object),
                })
            );
        });
    });

    describe('validateGoogleUser', () => {
        const googleUser: IGoogleUser = {
            googleId: '1234567890',
            email: 'andriatsilosani1@gmail.com',
            firstName: 'Andria',
            lastName: 'Tsilosani',
            avatar: 'https://lh3.googleusercontent.com/a/test',
        };

        it('should return existing user with token if found', async () => {
            userRepository.findOne.mockResolvedValue(mockUser);
            jwtService.sign.mockReturnValue('mock-jwt-token');

            const result = await service.validateGoogleUser(googleUser);

            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { googleId: googleUser.googleId },
            });
            expect(jwtService.sign).toHaveBeenCalledWith({
                sub: mockUser.id,
                email: mockUser.email,
                google: true,
            });
            expect(result).toEqual({
                user: mockUser,
                token: 'mock-jwt-token',
            });
        });

        it('should create a new user if not found', async () => {
            userRepository.findOne.mockResolvedValue(null);
            userRepository.create.mockReturnValue(mockUser);
            userRepository.save.mockResolvedValue(mockUser);
            jwtService.sign.mockReturnValue('mock-jwt-token');

            const result = await service.validateGoogleUser(googleUser);

            expect(userRepository.create).toHaveBeenCalledWith({
                firstName: googleUser.firstName,
                lastName: googleUser.lastName,
                email: googleUser.email,
                avatar: googleUser.avatar,
                googleId: googleUser.googleId,
                role: 'client',
            });
            expect(result.token).toBe('mock-jwt-token');
            expect(result.user).toEqual(mockUser);
        });

        it('should throw error if repository.save fails', async () => {
            userRepository.findOne.mockResolvedValue(null);
            userRepository.create.mockReturnValue(mockUser);
            userRepository.save.mockRejectedValue(new Error('DB error'));

            await expect(
                service.validateGoogleUser(googleUser)
            ).rejects.toThrow('DB error');
        });
    });
});
