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
import { IAdminService } from '../admin/service/interface/admin.interface';
import { AdminService } from '../admin/service/admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AdminController } from '../admin/controller/admin.controller';
import { AuthorOrAdminGuard } from '../../common/guards/author-or-admin.guard';
import { LogModule } from '../../log/module/log.module';
import { ConfigurationModule } from '../../config/module/config.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([UserEntity, VinylEntity]),
        VinylModule,
        ReviewModule,
        AuthModule,
        LogModule,
        ConfigurationModule
    ],
    providers: [
        ClientService,
        AdminService,
        {
            provide: IClientService,
            useClass: ClientService,
        },
        {
            provide: IAdminService,
            useClass: AdminService,
        },
        JwtAuthGuard,
        RolesGuard,
        AuthorOrAdminGuard,
    ],
    controllers: [ClientController, AdminController],
    exports: [IClientService, IAdminService, TypeOrmModule],
})
export class UserModule {}
