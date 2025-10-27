import { Module } from '@nestjs/common';
import { VinylService } from '../service/vinyl.service';
import { VinylController } from '../controller/vinyl.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VinylEntity } from '../model/vinyl.entity';
import { IVinylService } from '../service/interface/IVinylService.interface';
import { ReviewEntity } from '../../review/model/review.entity';

@Module({
    imports: [TypeOrmModule.forFeature([VinylEntity]), ReviewEntity],
    providers: [
        VinylService,
        {
            provide: IVinylService,
            useClass: VinylService,
        },
    ],
    controllers: [VinylController],
    exports: [VinylService],
})
export class VinylModule {}
