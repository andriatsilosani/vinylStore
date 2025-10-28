import { forwardRef, Module } from '@nestjs/common';
import { DiscogsService } from '../service/discogs.service';
import { IDiscogsService } from '../service/interface/discogs.interface';
import { ConfigurationModule } from '../../config/module/config.module';
import { VinylDiscogsController } from '../controller/discogs.controller';
import { VinylModule } from '../../vinyl/module/vinyl.module';
import { AuthModule } from '../../auth/module/auth.module';

@Module({
    imports: [
        ConfigurationModule,
        forwardRef(() => VinylModule),
        forwardRef(() => AuthModule),
    ],
    controllers: [VinylDiscogsController],
    providers: [
        {
            provide: IDiscogsService,
            useClass: DiscogsService,
        },
    ],
    exports: [IDiscogsService],
})
export class DiscogsModule {}
