import { Module } from '@nestjs/common';
import { NodemailerEmailService } from '../service/nodemailer.email.service';
import { IEmailService } from '../service/interface/email.interface';
import { ConfigurationModule } from '../../config/module/config.module';

@Module({
    imports: [ConfigurationModule],
    providers: [
        {
            provide: IEmailService,
            useClass: NodemailerEmailService,
        },
    ],
    exports: [IEmailService],
})
export class EmailModule {}
