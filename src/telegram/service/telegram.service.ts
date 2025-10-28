import { Injectable, Logger } from '@nestjs/common';
import TelegramBot from 'node-telegram-bot-api';

@Injectable()
export class TelegramService {
    private readonly logger = new Logger(TelegramService.name);
    private bot!: TelegramBot;
    private readonly chatId: string;

    constructor() {
        const token = process.env.TELEGRAM_BOT_TOKEN;
        this.chatId = process.env.TELEGRAM_CHANNEL_ID || '';

        if (!token || !this.chatId) {
            this.logger.warn('Telegram configuration missing');
            return;
        }

        this.bot = new TelegramBot(token, { polling: false });
        this.logger.log('Telegram bot initialized');
    }

    async postVinyl(vinyl: { title: string; price: number; link: string }) {
        if (!this.bot) return;

        const message = `
            🎵 *${vinyl.title}*
            💰 *Price:* $${vinyl.price}
            🛒 [View in Store](${vinyl.link})
    `.trim();

        await this.bot.sendMessage(this.chatId, message, {
            parse_mode: 'Markdown',
        });
        this.logger.log(`Posted vinyl: ${vinyl.title}`);
    }
}
