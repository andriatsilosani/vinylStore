import { Module } from '@nestjs/common';
import { NodemailerEmailService } from '../service/nodemailer.email.service';
import { IEmailService } from '../service/interface/email.interface';

@Module({
    providers: [
        {
            provide: IEmailService,
            useClass: NodemailerEmailService,
        },
    ],
    exports: [IEmailService],
})
export class EmailModule {}
