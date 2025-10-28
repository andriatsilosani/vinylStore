import { NodemailerEmailService } from '../nodemailer.email.service';
import * as nodemailer from 'nodemailer';
import { ConfigurationService } from '../../../config/service/config.service';

jest.mock('nodemailer');

describe('NodemailerEmailService', () => {
    let emailService: NodemailerEmailService;
    const sendMailMock = jest.fn();

    beforeEach(() => {
        const mockConfigService = {
            getEmailHost: jest.fn(() => 'smtp.test.com'),
            getEmailPort: jest.fn(() => 587),
            getEmailSecure: jest.fn(() => false),
            getEmailUser: jest.fn(() => 'test@test.com'),
            getEmailPass: jest.fn(() => 'testpass123'),
            getEmailFrom: jest.fn(() => 'noreply@test.com'),
        };

        (nodemailer.createTransport as jest.Mock).mockReturnValue({
            sendMail: sendMailMock,
        });

        emailService = new NodemailerEmailService(
            mockConfigService as unknown as ConfigurationService
        );

        jest.clearAllMocks();
    });

    it('should send payment confirmation email', async () => {
        sendMailMock.mockResolvedValueOnce(true);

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
