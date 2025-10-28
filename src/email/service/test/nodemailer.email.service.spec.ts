import { NodemailerEmailService } from '../nodemailer.email.service';
import * as nodemailer from 'nodemailer';

jest.mock('nodemailer');

describe('NodemailerEmailService', () => {
    let emailService: NodemailerEmailService;
    const sendMailMock = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();

        (nodemailer.createTransport as jest.Mock).mockReturnValue({
            sendMail: sendMailMock,
        });
        emailService = new NodemailerEmailService();
    });

    it('should send payment confirmation email', async () => {
        await emailService.sendPaymentConfirmation(
            'test@example.com',
            'Dark Side of the Moon',
            19.99
        );
        expect(sendMailMock).toHaveBeenCalledWith(
            expect.objectContaining({
                to: 'test@example.com',
                subject: 'Your Vinyl Store Payment Confirmation',
            })
        );
    });

    it('should throw if sendMail fails', async () => {
        sendMailMock.mockRejectedValueOnce(new Error('SMTP fail'));
        await expect(
            emailService.sendPaymentConfirmation(
                'test@example.com',
                'Dark Side of the Moon',
                19.99
            )
        ).rejects.toThrow('SMTP fail');
    });
});
