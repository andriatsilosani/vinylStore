import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import { PaymentService } from '../payment.service';
import { PaymentEntity } from '../../model/payment.entity';
import { VinylEntity } from '../../../vinyl/model/vinyl.entity';
import { UserEntity } from '../../../user/model/user.entity';
import { IEmailService } from '../../../email/service/interface/email.interface';
import { ConfigurationService } from '../../../config/service/config.service';

jest.mock('stripe', () => {
    return jest.fn().mockImplementation(() => ({
        paymentIntents: {
            create: jest.fn(),
        },
    }));
});

describe('PaymentService', () => {
    let service: PaymentService;
    let paymentRepository: Repository<PaymentEntity>;
    let vinylRepository: Repository<VinylEntity>;
    let userRepository: Repository<UserEntity>;
    let emailService: IEmailService;
    let stripeInstance: Stripe;

    const mockUser: Partial<UserEntity> = {
        id: 'user-123',
        email: 'test@example.com',
        firstName: 'testuser',
        lastName: 'testuser',
    };

    const mockVinyl: Partial<VinylEntity> = {
        id: 'vinyl-123',
        title: 'Test Album',
        price: 29.99 as any,
        isSold: false,
    };

    const mockPaymentIntent = {
        id: 'pi_test123',
        status: 'succeeded',
        amount: 2999,
        currency: 'usd',
    };

    const mockConfigService = {
        getStripeSecretKey: jest.fn(() => 'sk_test_mock'),
        getClientUrl: jest.fn(() => 'http://localhost:3000'),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                PaymentService,
                {
                    provide: getRepositoryToken(PaymentEntity),
                    useValue: {
                        create: jest.fn(),
                        save: jest.fn(),
                        findOne: jest.fn(),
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
                    provide: IEmailService,
                    useValue: {
                        sendPaymentConfirmation: jest.fn(),
                    },
                },
                {
                    provide: ConfigurationService, 
                    useValue: mockConfigService,
                },
            ],
        }).compile();

        service = module.get<PaymentService>(PaymentService);
        paymentRepository = module.get<Repository<PaymentEntity>>(
            getRepositoryToken(PaymentEntity)
        );
        vinylRepository = module.get<Repository<VinylEntity>>(
            getRepositoryToken(VinylEntity)
        );
        userRepository = module.get<Repository<UserEntity>>(
            getRepositoryToken(UserEntity)
        );
        emailService = module.get<IEmailService>(IEmailService);

        stripeInstance = (service as any).stripe;

        process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('purchaseVinyl', () => {
        it('should successfully purchase a vinyl', async () => {
            const userId = 'user-123';
            const vinylId = 'vinyl-123';
            const paymentMethodId = 'pm_test123';

            jest.spyOn(userRepository, 'findOne')
                .mockResolvedValueOnce(mockUser as UserEntity)
                .mockResolvedValueOnce(mockUser as UserEntity);

            jest.spyOn(vinylRepository, 'findOne')
                .mockResolvedValueOnce(mockVinyl as VinylEntity)
                .mockResolvedValueOnce(mockVinyl as VinylEntity);

            jest.spyOn(
                stripeInstance.paymentIntents,
                'create'
            ).mockResolvedValue(mockPaymentIntent as any);

            const mockPayment = {
                id: 'payment-123',
                stripePaymentId: mockPaymentIntent.id,
                user: mockUser,
                vinyl: mockVinyl,
                amount: mockVinyl.price,
                status: mockPaymentIntent.status,
            };

            jest.spyOn(paymentRepository, 'create').mockReturnValue(
                mockPayment as any
            );
            jest.spyOn(paymentRepository, 'save').mockResolvedValue(
                mockPayment as any
            );
            jest.spyOn(vinylRepository, 'save').mockResolvedValue(
                mockVinyl as any
            );
            jest.spyOn(
                emailService,
                'sendPaymentConfirmation'
            ).mockResolvedValue(undefined);

            const result = await service.purchaseVinyl(
                userId,
                vinylId,
                paymentMethodId
            );

            expect(userRepository.findOne).toHaveBeenCalledTimes(2);
            expect(vinylRepository.findOne).toHaveBeenCalledTimes(2);
            expect(stripeInstance.paymentIntents.create).toHaveBeenCalledWith({
                amount: 2999,
                currency: 'usd',
                payment_method: paymentMethodId,
                confirm: true,
                automatic_payment_methods: {
                    enabled: true,
                    allow_redirects: 'never',
                },
                receipt_email: mockUser.email,
            });
            expect(paymentRepository.create).toHaveBeenCalledWith({
                stripePaymentId: mockPaymentIntent.id,
                user: mockUser,
                vinyl: mockVinyl,
                amount: mockVinyl.price,
                status: mockPaymentIntent.status,
            });
            expect(paymentRepository.save).toHaveBeenCalledWith(mockPayment);
            expect(vinylRepository.save).toHaveBeenCalled();
            expect(emailService.sendPaymentConfirmation).toHaveBeenCalledWith(
                mockUser.email,
                mockVinyl.title,
                mockVinyl.price
            );
            expect(result).toEqual(mockPayment);
        });

        it('should throw BadRequestException when user is not found', async () => {
            const userId = 'nonexistent-user';
            const vinylId = 'vinyl-123';
            const paymentMethodId = 'pm_test123';

            jest.spyOn(userRepository, 'findOne')
                .mockResolvedValueOnce(null)
                .mockResolvedValueOnce(null);

            jest.spyOn(vinylRepository, 'findOne').mockResolvedValue(
                mockVinyl as VinylEntity
            );

            await expect(
                service.purchaseVinyl(userId, vinylId, paymentMethodId)
            ).rejects.toThrow(BadRequestException);
            await expect(
                service.purchaseVinyl(userId, vinylId, paymentMethodId)
            ).rejects.toThrow('Stripe error: User not found');
        });

        it('should throw NotFoundException when vinyl is not found', async () => {
            const userId = 'user-123';
            const vinylId = 'nonexistent-vinyl';
            const paymentMethodId = 'pm_test123';

            jest.spyOn(userRepository, 'findOne').mockResolvedValue(
                mockUser as UserEntity
            );

            jest.spyOn(vinylRepository, 'findOne')
                .mockResolvedValueOnce(null)
                .mockResolvedValueOnce(null);

            await expect(
                service.purchaseVinyl(userId, vinylId, paymentMethodId)
            ).rejects.toThrow(NotFoundException);
            await expect(
                service.purchaseVinyl(userId, vinylId, paymentMethodId)
            ).rejects.toThrow('Vinyl not found');
        });

        it('should throw BadRequestException when vinyl price is invalid', async () => {
            const userId = 'user-123';
            const vinylId = 'vinyl-123';
            const paymentMethodId = 'pm_test123';

            const invalidVinyl = { ...mockVinyl, price: 'invalid' as any };

            jest.spyOn(userRepository, 'findOne').mockResolvedValue(
                mockUser as UserEntity
            );

            jest.spyOn(vinylRepository, 'findOne').mockResolvedValue(
                invalidVinyl as VinylEntity
            );

            await expect(
                service.purchaseVinyl(userId, vinylId, paymentMethodId)
            ).rejects.toThrow(BadRequestException);
            await expect(
                service.purchaseVinyl(userId, vinylId, paymentMethodId)
            ).rejects.toThrow('Stripe error: Invalid vinyl price');
        });

        it('should throw BadRequestException when vinyl is already sold', async () => {
            const userId = 'user-123';
            const vinylId = 'vinyl-123';
            const paymentMethodId = 'pm_test123';

            const soldVinyl = { ...mockVinyl, isSold: true };

            jest.spyOn(userRepository, 'findOne').mockResolvedValue(
                mockUser as UserEntity
            );

            jest.spyOn(vinylRepository, 'findOne').mockResolvedValue(
                soldVinyl as VinylEntity
            );

            await expect(
                service.purchaseVinyl(userId, vinylId, paymentMethodId)
            ).rejects.toThrow(BadRequestException);
            await expect(
                service.purchaseVinyl(userId, vinylId, paymentMethodId)
            ).rejects.toThrow(
                'Stripe error: This vinyl has already been sold.'
            );
        });

        it('should handle Stripe payment failure', async () => {
            const userId = 'user-123';
            const vinylId = 'vinyl-123';
            const paymentMethodId = 'pm_test123';

            const freshVinyl = { ...mockVinyl, isSold: false };

            jest.spyOn(userRepository, 'findOne').mockResolvedValue(
                mockUser as UserEntity
            );

            jest.spyOn(vinylRepository, 'findOne').mockResolvedValue(
                freshVinyl as VinylEntity
            );

            const stripeError = new Error('Payment declined');
            jest.spyOn(
                stripeInstance.paymentIntents,
                'create'
            ).mockRejectedValue(stripeError);

            await expect(
                service.purchaseVinyl(userId, vinylId, paymentMethodId)
            ).rejects.toThrow(BadRequestException);
            await expect(
                service.purchaseVinyl(userId, vinylId, paymentMethodId)
            ).rejects.toThrow('Stripe error: Payment declined');
        });

        it('should correctly calculate amount for decimal prices', async () => {
            const userId = 'user-123';
            const vinylId = 'vinyl-123';
            const paymentMethodId = 'pm_test123';

            const vinylWithDecimal = {
                ...mockVinyl,
                price: 19.99 as any,
                isSold: false,
            };

            jest.spyOn(userRepository, 'findOne').mockResolvedValue(
                mockUser as UserEntity
            );

            jest.spyOn(vinylRepository, 'findOne').mockResolvedValue(
                vinylWithDecimal as VinylEntity
            );

            jest.spyOn(
                stripeInstance.paymentIntents,
                'create'
            ).mockResolvedValue(mockPaymentIntent as any);

            jest.spyOn(paymentRepository, 'create').mockReturnValue({} as any);
            jest.spyOn(paymentRepository, 'save').mockResolvedValue({} as any);
            jest.spyOn(vinylRepository, 'save').mockResolvedValue({} as any);
            jest.spyOn(
                emailService,
                'sendPaymentConfirmation'
            ).mockResolvedValue(undefined);

            await service.purchaseVinyl(userId, vinylId, paymentMethodId);

            expect(stripeInstance.paymentIntents.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    amount: 1999,
                })
            );
        });

        it('should mark vinyl as sold and assign purchasedBy', async () => {
            const userId = 'user-123';
            const vinylId = 'vinyl-123';
            const paymentMethodId = 'pm_test123';

            const vinylToUpdate = { ...mockVinyl, isSold: false };

            jest.spyOn(userRepository, 'findOne').mockResolvedValue(
                mockUser as UserEntity
            );

            jest.spyOn(vinylRepository, 'findOne').mockResolvedValue(
                vinylToUpdate as VinylEntity
            );

            jest.spyOn(
                stripeInstance.paymentIntents,
                'create'
            ).mockResolvedValue(mockPaymentIntent as any);

            jest.spyOn(paymentRepository, 'create').mockReturnValue({} as any);
            jest.spyOn(paymentRepository, 'save').mockResolvedValue({} as any);

            const vinylSaveSpy = jest
                .spyOn(vinylRepository, 'save')
                .mockResolvedValue(vinylToUpdate as any);

            jest.spyOn(
                emailService,
                'sendPaymentConfirmation'
            ).mockResolvedValue(undefined);

            await service.purchaseVinyl(userId, vinylId, paymentMethodId);

            expect(vinylToUpdate.isSold).toBe(true);
            expect(vinylToUpdate.purchasedBy).toEqual(mockUser);
            expect(vinylSaveSpy).toHaveBeenCalledWith(vinylToUpdate);
        });

        it('should send payment confirmation email', async () => {
            const userId = 'user-123';
            const vinylId = 'vinyl-123';
            const paymentMethodId = 'pm_test123';

            const freshVinyl = { ...mockVinyl, isSold: false };

            jest.spyOn(userRepository, 'findOne').mockResolvedValue(
                mockUser as UserEntity
            );

            jest.spyOn(vinylRepository, 'findOne').mockResolvedValue(
                freshVinyl as VinylEntity
            );

            jest.spyOn(
                stripeInstance.paymentIntents,
                'create'
            ).mockResolvedValue(mockPaymentIntent as any);

            jest.spyOn(paymentRepository, 'create').mockReturnValue({} as any);
            jest.spyOn(paymentRepository, 'save').mockResolvedValue({} as any);
            jest.spyOn(vinylRepository, 'save').mockResolvedValue({} as any);

            const emailSpy = jest
                .spyOn(emailService, 'sendPaymentConfirmation')
                .mockResolvedValue(undefined);

            await service.purchaseVinyl(userId, vinylId, paymentMethodId);

            expect(emailSpy).toHaveBeenCalledWith(
                mockUser.email,
                freshVinyl.title,
                freshVinyl.price
            );
        });
    });
});
