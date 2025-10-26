import { Module } from "@nestjs/common";
import { VinylService } from "../service/vinyl.service";
import { VinylController } from "../controller/vinyl.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { VinylEntity } from "../model/vinyl.entity";
import { IVinylService } from "../service/interface/IVinylService.interface";

@Module({
    imports: [TypeOrmModule.forFeature([VinylEntity])],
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
