import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus } from '@nestjs/common';
import { PaymentController } from '../payment.controller';
import { IPaymentService } from '../../service/interface/payment.interface';
import { UserEntity } from '../../../user/model/user.entity';
import { PaymentEntity } from '../../model/payment.entity';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CreatePaymentDto } from '../../model/dto/createPayment.dto';
import { PaymentDto } from '../../model/dto/payment.dto';

describe('PaymentController', () => {
    let controller: PaymentController;
    let paymentService: IPaymentService;

    const mockUser: UserEntity = {
        id: 'user-123',
        email: 'test@example.com',
        username: 'testuser',
    } as unknown as UserEntity;

    const mockPaymentEntity: PaymentEntity = {
        id: 'payment-123',
        stripePaymentId: 'pi_test123',
        amount: 29.99 as any,
        status: 'succeeded',
        createdAt: new Date('2024-01-01'),
        user: mockUser,
        vinyl: {
            id: 'vinyl-123',
            title: 'Test Album',
            artist: 'Test Artist',
            price: 29.99 as any,
        } as any,
    } as PaymentEntity;

    const mockPaymentService = {
        purchaseVinyl: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [PaymentController],
            providers: [
                {
                    provide: IPaymentService,
                    useValue: mockPaymentService,
                },
            ],
        })
            .overrideGuard(JwtAuthGuard)
            .useValue({ canActivate: jest.fn(() => true) })
            .compile();

        controller = module.get<PaymentController>(PaymentController);
        paymentService = module.get<IPaymentService>(IPaymentService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('purchaseVinyl', () => {
        it('should be defined', () => {
            expect(controller).toBeDefined();
        });

        it('should successfully purchase a vinyl', async () => {
            const vinylId = 'vinyl-123';
            const createPaymentDto: CreatePaymentDto = {
                paymentMethodId: 'pm_test123',
            };

            mockPaymentService.purchaseVinyl.mockResolvedValue(
                mockPaymentEntity
            );

            const result = await controller.purchaseVinyl(
                vinylId,
                createPaymentDto,
                mockUser
            );

            expect(paymentService.purchaseVinyl).toHaveBeenCalledWith(
                mockUser.id,
                vinylId,
                createPaymentDto.paymentMethodId
            );
            expect(paymentService.purchaseVinyl).toHaveBeenCalledTimes(1);
            expect(result).toBeInstanceOf(PaymentDto);
            expect(result).toMatchObject({
                id: mockPaymentEntity.id,
                stripePaymentId: mockPaymentEntity.stripePaymentId,
                amount: mockPaymentEntity.amount,
                status: mockPaymentEntity.status,
            });
        });

        it('should pass correct parameters to payment service', async () => {
            const vinylId = 'vinyl-456';
            const createPaymentDto: CreatePaymentDto = {
                paymentMethodId: 'pm_test456',
            };
            const customUser = {
                ...mockUser,
                id: 'user-456',
            } as UserEntity;

            mockPaymentService.purchaseVinyl.mockResolvedValue(
                mockPaymentEntity
            );

            await controller.purchaseVinyl(
                vinylId,
                createPaymentDto,
                customUser
            );

            expect(paymentService.purchaseVinyl).toHaveBeenCalledWith(
                customUser.id,
                vinylId,
                createPaymentDto.paymentMethodId
            );
        });

        it('should return PaymentDto with correct structure', async () => {
            const vinylId = 'vinyl-123';
            const createPaymentDto: CreatePaymentDto = {
                paymentMethodId: 'pm_test123',
            };

            mockPaymentService.purchaseVinyl.mockResolvedValue(
                mockPaymentEntity
            );

            const result = await controller.purchaseVinyl(
                vinylId,
                createPaymentDto,
                mockUser
            );

            expect(result).toHaveProperty('id');
            expect(result).toHaveProperty('stripePaymentId');
            expect(result).toHaveProperty('amount');
            expect(result).toHaveProperty('status');
        });

        it('should handle service errors and propagate them', async () => {
            const vinylId = 'vinyl-123';
            const createPaymentDto: CreatePaymentDto = {
                paymentMethodId: 'pm_test123',
            };
            const error = new Error('Payment processing failed');

            mockPaymentService.purchaseVinyl.mockRejectedValue(error);

            await expect(
                controller.purchaseVinyl(vinylId, createPaymentDto, mockUser)
            ).rejects.toThrow('Payment processing failed');
            expect(paymentService.purchaseVinyl).toHaveBeenCalledWith(
                mockUser.id,
                vinylId,
                createPaymentDto.paymentMethodId
            );
        });

        it('should handle NotFoundException from service', async () => {
            const vinylId = 'nonexistent-vinyl';
            const createPaymentDto: CreatePaymentDto = {
                paymentMethodId: 'pm_test123',
            };
            const notFoundError = new Error('Vinyl not found');
            notFoundError.name = 'NotFoundException';

            mockPaymentService.purchaseVinyl.mockRejectedValue(notFoundError);

            await expect(
                controller.purchaseVinyl(vinylId, createPaymentDto, mockUser)
            ).rejects.toThrow('Vinyl not found');
        });

        it('should handle BadRequestException from service', async () => {
            const vinylId = 'vinyl-123';
            const createPaymentDto: CreatePaymentDto = {
                paymentMethodId: 'pm_invalid',
            };
            const badRequestError = new Error('Invalid payment method');
            badRequestError.name = 'BadRequestException';

            mockPaymentService.purchaseVinyl.mockRejectedValue(badRequestError);

            await expect(
                controller.purchaseVinyl(vinylId, createPaymentDto, mockUser)
            ).rejects.toThrow('Invalid payment method');
        });

        it('should work with different payment method IDs', async () => {
            const vinylId = 'vinyl-123';
            const paymentMethods = [
                'pm_card_visa',
                'pm_card_mastercard',
                'pm_card_amex',
            ];

            mockPaymentService.purchaseVinyl.mockResolvedValue(
                mockPaymentEntity
            );

            for (const paymentMethodId of paymentMethods) {
                const createPaymentDto: CreatePaymentDto = { paymentMethodId };

                await controller.purchaseVinyl(
                    vinylId,
                    createPaymentDto,
                    mockUser
                );

                expect(paymentService.purchaseVinyl).toHaveBeenCalledWith(
                    mockUser.id,
                    vinylId,
                    paymentMethodId
                );
            }

            expect(paymentService.purchaseVinyl).toHaveBeenCalledTimes(3);
        });

        it('should handle different vinyl IDs correctly', async () => {
            const vinylIds = ['vinyl-1', 'vinyl-2', 'vinyl-3'];
            const createPaymentDto: CreatePaymentDto = {
                paymentMethodId: 'pm_test123',
            };

            mockPaymentService.purchaseVinyl.mockResolvedValue(
                mockPaymentEntity
            );

            for (const vinylId of vinylIds) {
                await controller.purchaseVinyl(
                    vinylId,
                    createPaymentDto,
                    mockUser
                );

                expect(paymentService.purchaseVinyl).toHaveBeenCalledWith(
                    mockUser.id,
                    vinylId,
                    createPaymentDto.paymentMethodId
                );
            }

            expect(paymentService.purchaseVinyl).toHaveBeenCalledTimes(3);
        });

        it('should extract user ID from authenticated user', async () => {
            const vinylId = 'vinyl-123';
            const createPaymentDto: CreatePaymentDto = {
                paymentMethodId: 'pm_test123',
            };
            const authenticatedUser = {
                id: 'auth-user-789',
                email: 'auth@example.com',
                username: 'authuser',
            } as unknown as UserEntity;

            mockPaymentService.purchaseVinyl.mockResolvedValue(
                mockPaymentEntity
            );

            await controller.purchaseVinyl(
                vinylId,
                createPaymentDto,
                authenticatedUser
            );

            expect(paymentService.purchaseVinyl).toHaveBeenCalledWith(
                'auth-user-789',
                vinylId,
                createPaymentDto.paymentMethodId
            );
        });
    });

    describe('Controller Metadata', () => {
        it('should have correct route path', () => {
            const controllerMetadata = Reflect.getMetadata(
                'path',
                PaymentController
            );
            expect(controllerMetadata).toBe('vinyls');
        });

        it('should have JwtAuthGuard applied to purchaseVinyl', () => {
            const guards = Reflect.getMetadata(
                '__guards__',
                PaymentController.prototype.purchaseVinyl
            );
            expect(guards).toBeDefined();
        });
    });

    describe('Integration with PaymentDto', () => {
        it('should correctly transform PaymentEntity to PaymentDto', async () => {
            const vinylId = 'vinyl-123';
            const createPaymentDto: CreatePaymentDto = {
                paymentMethodId: 'pm_test123',
            };

            const detailedPayment = {
                ...mockPaymentEntity,
                createdAt: new Date('2024-01-15T10:30:00Z'),
                updatedAt: new Date('2024-01-15T10:30:05Z'),
            };

            mockPaymentService.purchaseVinyl.mockResolvedValue(detailedPayment);

            const result = await controller.purchaseVinyl(
                vinylId,
                createPaymentDto,
                mockUser
            );

            expect(result).toBeInstanceOf(PaymentDto);
            expect(result.id).toBe(detailedPayment.id);
            expect(result.stripePaymentId).toBe(
                detailedPayment.stripePaymentId
            );
            expect(result.amount).toBe(detailedPayment.amount);
            expect(result.status).toBe(detailedPayment.status);
        });
    });

    describe('Error Scenarios', () => {
        it('should not catch or modify service errors', async () => {
            const vinylId = 'vinyl-123';
            const createPaymentDto: CreatePaymentDto = {
                paymentMethodId: 'pm_test123',
            };
            const serviceError = new Error('Service unavailable');

            mockPaymentService.purchaseVinyl.mockRejectedValue(serviceError);

            await expect(
                controller.purchaseVinyl(vinylId, createPaymentDto, mockUser)
            ).rejects.toThrow(serviceError);
        });

        it('should handle timeout errors from service', async () => {
            const vinylId = 'vinyl-123';
            const createPaymentDto: CreatePaymentDto = {
                paymentMethodId: 'pm_test123',
            };
            const timeoutError = new Error('Request timeout');

            mockPaymentService.purchaseVinyl.mockRejectedValue(timeoutError);

            await expect(
                controller.purchaseVinyl(vinylId, createPaymentDto, mockUser)
            ).rejects.toThrow('Request timeout');
        });
    });
});
