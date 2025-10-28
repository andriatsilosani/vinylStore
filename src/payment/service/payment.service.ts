import {
    Injectable,
    NotFoundException,
    BadRequestException,
    Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Stripe from 'stripe';
import { VinylEntity } from '../../vinyl/model/vinyl.entity';
import { UserEntity } from '../../user/model/user.entity';
import { PaymentEntity } from '../model/payment.entity';
import { IEmailService } from '../../email/service/interface/email.interface';
import { IPaymentService } from './interface/payment.interface';
import { ConfigurationService } from '../../config/service/config.service';

@Injectable()
export class PaymentService extends IPaymentService {
    private stripe: Stripe;

    constructor(
        @InjectRepository(PaymentEntity)
        private readonly paymentRepository: Repository<PaymentEntity>,
        @InjectRepository(VinylEntity)
        private readonly vinylRepository: Repository<VinylEntity>,
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,
        @Inject(IEmailService) private readonly emailService: IEmailService,
        private readonly config: ConfigurationService
    ) {
        super();
        this.stripe = new Stripe(config.getStripeSecretKey(), {
            apiVersion: '2025-09-30.clover',
        });
    }

    async purchaseVinyl(
        userId: string,
        vinylId: string,
        paymentMethodId: string
    ): Promise<PaymentEntity> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        const vinyl = await this.vinylRepository.findOne({
            where: { id: vinylId },
        });

        if (!vinyl) throw new NotFoundException('Vinyl not found');

        try {
            const user = await this.userRepository.findOne({
                where: { id: userId },
            });
            if (!user) throw new NotFoundException('User not found');

            const vinyl = await this.vinylRepository.findOne({
                where: { id: vinylId },
            });
            if (!vinyl) throw new NotFoundException('Vinyl not found');

            const priceValue = parseFloat(vinyl.price as unknown as string);
            if (isNaN(priceValue)) {
                throw new BadRequestException('Invalid vinyl price');
            }

            if (vinyl.isSold) {
                throw new BadRequestException(
                    'This vinyl has already been sold.'
                );
            }

            const paymentIntent = await this.stripe.paymentIntents.create({
                amount: Math.round(priceValue * 100),
                currency: 'usd',
                payment_method: paymentMethodId,
                confirm: true,
                automatic_payment_methods: {
                    enabled: true,
                    allow_redirects: 'never',
                },
                receipt_email: user.email,
            });

            const payment = this.paymentRepository.create({
                stripePaymentId: paymentIntent.id,
                user,
                vinyl,
                amount: vinyl.price,
                status: paymentIntent.status,
            });

            await this.paymentRepository.save(payment);

            vinyl.isSold = true;
            vinyl.purchasedBy = user;
            await this.vinylRepository.save(vinyl);

            await this.emailService.sendPaymentConfirmation(
                user.email,
                vinyl.title,
                vinyl.price
            );

            return payment;
        } catch (error: any) {
            throw new BadRequestException(`Stripe error: ${error.message}`);
        }
    }
}
