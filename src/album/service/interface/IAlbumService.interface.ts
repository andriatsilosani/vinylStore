import { AlbumEntity } from "../../model/album.entity";
import { AlbumDto } from "../../model/dto/album.dto";
import { CreateAlbumDto } from "../../model/dto/createAlbum.dto";
import { UpdateAlbumDto } from "../../model/dto/updateAlbum.dto";

export abstract class IAlbumService {
    abstract findAll(): Promise<AlbumEntity[]>;
    abstract findOne(id: string): Promise<AlbumEntity>;
    abstract createAlbum(dto: CreateAlbumDto): Promise<AlbumDto>;
    abstract updateAlbum(id: string, dto: UpdateAlbumDto): Promise<AlbumDto>;
    abstract deleteAlbum(id: string): Promise<{ message: string }>;
}
