import { ApiProperty } from '@nestjs/swagger';
import { PaymentEntity } from '../payment.entity';

export class PaymentDto {
    @ApiProperty({ example: 'uuid-1234-5678' })
    id: string;

    @ApiProperty({ example: 'pi_3MZq2...' })
    stripePaymentId: string;

    @ApiProperty({ example: 19.99 })
    amount: number;

    @ApiProperty({ example: 'succeeded' })
    status: string;

    @ApiProperty({ example: '2025-10-28T10:30:00Z' })
    createdAt: Date;

    constructor(payment: PaymentEntity) {
        this.id = payment.id;
        this.stripePaymentId = payment.stripePaymentId;
        this.amount = Number(payment.amount);
        this.status = payment.status;
        this.createdAt = payment.createdAt;
    }
}
