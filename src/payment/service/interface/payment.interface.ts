import Stripe from 'stripe';
import { PaymentEntity } from '../../model/payment.entity';

export abstract class IPaymentService {
    abstract purchaseVinyl(
        userId: string,
        vinylId: string,
        paymentMethodId: string
    ): Promise<PaymentEntity>;
}
