import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentEntity } from '../model/payment.entity';
import { VinylEntity } from '../../vinyl/model/vinyl.entity';
import { UserEntity } from '../../user/model/user.entity';
import { PaymentController } from '../controller/payment.controller';
import { PaymentService } from '../service/payment.service';
import { IPaymentService } from '../service/interface/payment.interface';
import { EmailModule } from '../../email/module/email.module';
import { AuthModule } from '../../auth/module/auth.module';
import { ConfigurationModule } from '../../config/module/config.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([PaymentEntity, VinylEntity, UserEntity]),
        EmailModule,
        AuthModule,
        ConfigurationModule
    ],
    controllers: [PaymentController],
    providers: [
        {
            provide: IPaymentService,
            useClass: PaymentService,
        },
    ],
    exports: [IPaymentService],
})
export class PaymentModule {}
