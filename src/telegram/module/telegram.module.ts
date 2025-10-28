import { Module } from '@nestjs/common';
import { TelegramService } from '../service/telegram.service';
import { TelegramController } from '../controller/telegram.controller';
import { ConfigurationModule } from '../../config/module/config.module';

@Module({
    imports: [ConfigurationModule],
    controllers: [TelegramController],
    providers: [TelegramService],
    exports: [TelegramService],
})
export class TelegramModule {}
