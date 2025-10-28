export abstract class IEmailService {
    abstract sendMail(to: string, subject: string, html: string): Promise<void>;
    abstract sendPaymentConfirmation(
        email: string,
        vinylTitle: string,
        amount: number
    ): Promise<void>;
}
