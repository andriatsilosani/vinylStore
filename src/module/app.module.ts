import { Controller, Get, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigurationService } from '../config/service/config.service';
import { ConfigurationModule } from '../config/module/config.module';
import { VinylModule } from '../vinyl/module/vinyl.module';
import { AuthModule } from '../auth/module/auth.module';
import { UserModule } from '../user/module/user.module';
import { ReviewModule } from '../review/module/review.module';
import { LogModule } from '../log/module/log.module';
import { EmailModule } from '../email/module/email.module';
import { PaymentModule } from '../payment/module/payment.module';
import { DiscogsModule } from '../discogs/module/discogs.module';
import { TelegramModule } from '../telegram/module/telegram.module';

@Module({
    imports: [
        ConfigurationModule,
        TypeOrmModule.forRootAsync({
            imports: [ConfigurationModule],
            inject: [ConfigurationService],
            useFactory: (config: ConfigurationService) => ({
                type: 'postgres',
                url: config.getDatabaseUrl(),
                autoLoadEntities: true,
                synchronize: true,
            }),
        }),
        VinylModule,
        AuthModule,
        UserModule,
        ReviewModule,
        LogModule,
        EmailModule,
        PaymentModule,
        DiscogsModule,
        TelegramModule,
    ],
})
export class AppModule {}
