import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../auth.controller';
import { IAuthService } from '../../service/interface/auth.interface';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { UnauthorizedException } from '@nestjs/common';
import { RegisterUserDto } from '../../../user/model/dto/registerUser.dto';
import { LoginUserDto } from '../../../user/model/dto/loginUser.dto';
import { UserDto } from '../../../user/model/dto/user.dto';
import { UserEntity } from '../../../user/model/user.entity';
import { Request } from 'express';

describe('AuthController', () => {
    let controller: AuthController;
    let mockAuthService: {
        registerUser: jest.Mock;
        loginUser: jest.Mock;
        logout: jest.Mock;
    };

    beforeEach(async () => {
        mockAuthService = {
            registerUser: jest.fn(),
            loginUser: jest.fn(),
            logout: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [
                {
                    provide: IAuthService,
                    useValue: mockAuthService,
                },
            ],
        })
            .overrideGuard(JwtAuthGuard)
            .useValue({ canActivate: jest.fn(() => true) })
            .compile();

        controller = module.get<AuthController>(AuthController);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    // ------------------------------------------------------------
    describe('registerUser', () => {
        it('should register a new user successfully', async () => {
            const dto: RegisterUserDto = {
                firstName: 'Andria',
                lastName: 'Tsilosani',
                email: 'andria@example.com',
                password: 'strongpassword',
            };

            const savedUser: UserEntity = {
                id: 'uuid-1',
                firstName: 'Andria',
                lastName: 'Tsilosani',
                email: 'andria@example.com',
                password: 'hashedpassword',
                createdAt: new Date(),
                updatedAt: new Date(),
                role: 'client',
                vinyls: [],
                profilePicture: undefined,
                hashPassword: async () => {},
            };

            mockAuthService.registerUser.mockResolvedValue(savedUser);

            const result = await controller.registerUser(dto);

            expect(mockAuthService.registerUser).toHaveBeenCalledWith(dto);
            expect(result).toEqual({
                message: 'User registered successfully',
                user: new UserDto(savedUser),
            });
        });

        it('should throw an error if service throws', async () => {
            const dto: RegisterUserDto = {
                firstName: 'Andria',
                lastName: 'Tsilosani',
                email: 'andria@example.com',
                password: 'strongpassword',
            };

            mockAuthService.registerUser.mockRejectedValue(
                new Error('Something went wrong')
            );

            await expect(controller.registerUser(dto)).rejects.toThrow(
                'Something went wrong'
            );
        });
    });

    describe('loginUser', () => {
        it('should return a token on successful login', async () => {
            const dto: LoginUserDto = {
                email: 'andria@example.com',
                password: 'strongpassword',
            };

            const mockToken = { token: 'mock.jwt.token' };
            mockAuthService.loginUser.mockResolvedValue(mockToken);

            const result = await controller.loginUser(dto);

            expect(mockAuthService.loginUser).toHaveBeenCalledWith(dto);
            expect(result).toEqual({
                message: 'Login successful',
                token: { token: 'mock.jwt.token' },
            });
        });

        it('should throw if login fails', async () => {
            const dto: LoginUserDto = {
                email: 'andria@example.com',
                password: 'wrongpassword',
            };

            mockAuthService.loginUser.mockRejectedValue(
                new Error('Invalid credentials')
            );

            await expect(controller.loginUser(dto)).rejects.toThrow(
                'Invalid credentials'
            );
        });
    });

    describe('logout', () => {
        it('should logout successfully when token is provided', async () => {
            const mockRequest = {
                headers: { authorization: 'Bearer mock.jwt.token' },
            } as unknown as Request;

            mockAuthService.logout.mockResolvedValue({
                message: 'You have been logged out successfully',
            });

            const result = await controller.logout(mockRequest);

            expect(mockAuthService.logout).toHaveBeenCalledWith(
                'mock.jwt.token'
            );
            expect(result).toEqual({
                message: 'You have been logged out successfully',
            });
        });

        it('should throw UnauthorizedException when token is missing', async () => {
            const mockRequest = {
                headers: {},
            } as unknown as Request;

            try {
                await controller.logout(mockRequest);
                fail('Expected UnauthorizedException to be thrown');
            } catch (error: any) {
                expect(error).toBeInstanceOf(UnauthorizedException);
                expect(error.message).toBe('Missing authorization token');
                expect(error.getStatus()).toBe(401);
            }
        });

        it('should propagate errors from service logout', async () => {
            const mockRequest = {
                headers: { authorization: 'Bearer bad.token' },
            } as unknown as Request;

            mockAuthService.logout.mockRejectedValue(
                new Error('Failed to logout')
            );

            await expect(controller.logout(mockRequest)).rejects.toThrow(
                'Failed to logout'
            );
        });
    });
});
