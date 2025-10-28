import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { TelegramService } from '../service/telegram.service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ConfigurationService } from '../../config/service/config.service';

@ApiTags('Telegram')
@Controller('telegram')
export class TelegramController {
    constructor(
        private readonly telegramService: TelegramService,
        private readonly config: ConfigurationService
    ) {}

    @Get('test')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Send a test Telegram message',
        description:
            'Sends a sample vinyl message to your configured Telegram channel to verify bot integration.',
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Message successfully sent to Telegram channel.',
        schema: {
            example: {
                message: 'Telegram test message sent!',
            },
        },
    })
    @ApiResponse({
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        description: 'Failed to send the Telegram message.',
    })
    async testMessage() {
        const port = this.config.getPort();

        await this.telegramService.postVinyl({
            title: 'Test Vinyl 🎵',
            price: 19.99,
            link: `http://localhost:${port}/api/vinyl/test`,
        });
        return { message: 'Telegram test message sent!' };
    }
}
