import { Module } from "@nestjs/common";
import { AlbumService } from "../service/album.service";
import { AlbumController } from "../controller/album.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AlbumEntity } from "../model/album.entity";
import { IAlbumService } from "../service/interface/IAlbumService.interface";

@Module({
    imports: [TypeOrmModule.forFeature([AlbumEntity])],
    providers: [
        AlbumService,
        {
            provide: IAlbumService,
            useClass: AlbumService,
        },
    ],
    controllers: [AlbumController],
    exports: [AlbumService],
})
export class AlbumModule {}
