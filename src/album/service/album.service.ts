import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Not, Repository } from "typeorm";
import { AlbumEntity } from "../model/album.entity";
import { IAlbumService } from "./interface/IAlbumService.interface";
import { CreateAlbumDto } from "../module/dto/createAlbum.dto";
import { AlbumDto } from "../module/dto/album.dto";
import { UpdateAlbumDto } from "../module/dto/updateAlbum.dto";

@Injectable()
export class AlbumService extends IAlbumService {
    constructor(
        @InjectRepository(AlbumEntity)
        private readonly albumRepository: Repository<AlbumEntity>
    ) {
        super();
    }

    async findAll(): Promise<AlbumEntity[]> {
        return this.albumRepository.find();
    }

    async findOne(id: string): Promise<AlbumEntity> {
        const album = await this.albumRepository.findOneBy({ id });
        if (!album) {
            throw new NotFoundException(`Album with ID ${id} not found`);
        }
        return album;
    }

    async createAlbum(dto: CreateAlbumDto): Promise<AlbumDto> {
        const { title, authorName, price, description, image } = dto;

        if (!title?.trim() || !authorName || !price) {
            throw new BadRequestException("Missing Required Fields");
        }
        const duplicate = await this.albumRepository.findOne({
            where: { title },
        });
        if (duplicate) {
            throw new BadRequestException(
                "Album with this title already exists"
            );
        }
        const numericPrice = Number(price);
        if (isNaN(numericPrice)) {
            throw new BadRequestException("Price must be a valid number");
        }

        const album = this.albumRepository.create({
            title,
            authorName,
            price: numericPrice,
            description,
            image,
        });

        const savedAlbum = await this.albumRepository.save(album);
        return new AlbumDto(savedAlbum);
    }

    async updateAlbum(id: string, dto: UpdateAlbumDto): Promise<AlbumDto> {
        const album = await this.findOne(id);
        if (!album) throw new NotFoundException("Album Not Found");

        if (dto.title) album.title = dto.title;
        if (dto.description) album.description = dto.description;
        if (dto.price) album.price = dto.price;
        if (dto.image) album.image = dto.image;
        if (dto.authorName) album.authorName = dto.authorName;

        const updated = await this.albumRepository.save(album);

        return new AlbumDto(updated);
    }

    async deleteAlbum(id: string): Promise<{ message: string }> {
        const album = await this.findOne(id);
        if (!album) {
            throw new NotFoundException("Album Not Found");
        }
        await this.albumRepository.remove(album);

        return { message: "Album Removed Successfully" };
    }
}
