import { Controller, Get, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigurationService } from '../config/service/config.service';
import { ConfigurationModule } from '../config/module/config.module';
import { VinylModule } from '../vinyl/module/vinyl.module';
import { AuthModule } from '../auth/module/auth.module';
import { UserModule } from '../user/module/user.module';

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
    ],
})
export class AppModule {}
