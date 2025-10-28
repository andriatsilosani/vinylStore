import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { ConfigurationService } from '../service/config.service';

@Module({
    imports: [
        NestConfigModule.forRoot({
            isGlobal: true,
            expandVariables: true,
        }),
    ],
    providers: [ConfigurationService],
    exports: [ConfigurationService],
})
export class ConfigurationModule {}
