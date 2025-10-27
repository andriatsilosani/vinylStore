import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../model/user.entity';
import { ClientController } from '../client/controller/client.controller';
import { ClientService } from '../client/service/client.service';
import { IClientService } from '../client/service/interface/client.interface';
import { VinylService } from '../../vinyl/service/vinyl.service';
import { VinylModule } from '../../vinyl/module/vinyl.module';
import { VinylEntity } from '../../vinyl/model/vinyl.entity';
import { ReviewModule } from '../../review/module/review.module';
import { AuthModule } from '../../auth/module/auth.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([UserEntity, VinylEntity]),
        VinylModule,
        ReviewModule,
        AuthModule,
    ],
    providers: [
        ClientService,
        {
            provide: IClientService,
            useClass: ClientService,
        },
    ],
    controllers: [ClientController],
    exports: [ClientService],
})
export class UserModule {}
