import {
    Controller,
    Post,
    Param,
    Body,
    UseGuards,
    HttpCode,
    HttpStatus,
    Inject,
    Req,
} from '@nestjs/common';
import { IPaymentService } from '../service/interface/payment.interface';
import { CreatePaymentDto } from '../model/dto/createPayment.dto';
import { PaymentDto } from '../model/dto/payment.dto';
import { UserEntity } from '../../user/model/user.entity';
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiParam,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { User } from '../../common/decorator/user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Payments')
@Controller('vinyls')
export class PaymentController {
    constructor(
        @Inject(IPaymentService)
        private readonly paymentService: IPaymentService
    ) {}

    
    @Post(':id/purchase')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('access-token')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Purchase a vinyl record using Stripe' })
    @ApiParam({ name: 'id', description: 'Vinyl ID', example: 'uuid-1234' })
    @ApiBody({ type: CreatePaymentDto })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Payment successfully processed',
        type: PaymentDto,
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Vinyl or user not found',
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Stripe error or bad request',
    })
    async purchaseVinyl(
        @Param('id') vinylId: string,
        @Body() dto: CreatePaymentDto,
        @User() user: UserEntity
    ): Promise<PaymentDto> {
        const payment = await this.paymentService.purchaseVinyl(
            user.id,
            vinylId,
            dto.paymentMethodId
        );
        return new PaymentDto(payment);
    }
}
