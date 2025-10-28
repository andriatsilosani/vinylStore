import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
    @ApiProperty({
        description: 'Stripe payment method ID',
        example: 'pm_card_visa',
    })
    @IsNotEmpty()
    @IsString()
    paymentMethodId!: string;
}
