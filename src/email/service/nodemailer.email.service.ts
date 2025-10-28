import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { IEmailService } from './interface/email.interface';

@Injectable()
export class NodemailerEmailService extends IEmailService {
    private readonly logger = new Logger(NodemailerEmailService.name);
    private transporter: nodemailer.Transporter;

    constructor() {
        super();
        this.transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: Number(process.env.EMAIL_PORT),
            secure: process.env.EMAIL_SECURE === 'true',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });
    }

    async sendMail(to: string, subject: string, html: string): Promise<void> {
        try {
            await this.transporter.sendMail({
                from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
                to,
                subject,
                html,
            });
            this.logger.log(`Email sent successfully to ${to}`);
        } catch (error: any) {
            this.logger.error(
                `Failed to send email to ${to}: ${error.message}`
            );
            throw error;
        }
    }

    async sendPaymentConfirmation(
        email: string,
        vinylTitle: string,
        amount: number
    ): Promise<void> {
        const html = `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#333">
        <h2>🎵 Payment Successful!</h2>
        <p>Thank you for purchasing <strong>${vinylTitle}</strong>.</p>
        <p><b>Amount Paid:</b> $${amount.toFixed(2)}</p>
        <p>Enjoy your vinyl!</p>
        <p>– The Vinyl Store Team</p>
      </div>
    `;
        await this.sendMail(
            email,
            'Your Vinyl Store Payment Confirmation',
            html
        );
    }
}
