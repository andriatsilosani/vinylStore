import { Module } from '@nestjs/common';
import { VinylService } from '../service/vinyl.service';
import { VinylController } from '../controller/vinyl.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VinylEntity } from '../model/vinyl.entity';
import { IVinylService } from '../service/interface/IVinylService.interface';
import { ReviewEntity } from '../../review/model/review.entity';
import { AuthModule } from '../../auth/module/auth.module';
import { VinylRepository } from '../repository/vinyl.repository';
import { LogModule } from '../../log/module/log.module';
import { ConfigurationModule } from '../../config/module/config.module';
import { DiscogsModule } from '../../discogs/module/discogs.module';
import { TelegramModule } from '../../telegram/module/telegram.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([VinylEntity, ReviewEntity]),
        AuthModule,
        LogModule,
        ConfigurationModule,
        DiscogsModule,
        TelegramModule,
    ],
    controllers: [VinylController],
    providers: [
        VinylRepository,
        {
            provide: IVinylService,
            useClass: VinylService,
        },
        VinylService,
    ],
    exports: [VinylService, IVinylService, VinylRepository],
})
export class VinylModule {}
