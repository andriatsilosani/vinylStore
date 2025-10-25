import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    ParseIntPipe,
    BadRequestException,
    HttpCode,
    HttpStatus,
    Inject,
    Put,
} from "@nestjs/common";
import { AlbumEntity } from "../model/album.entity";
import { CreateAlbumDto } from "../module/dto/createAlbum.dto";
import { IAlbumService } from "../service/interface/IAlbumService.interface";
import { AlbumDto } from "../module/dto/album.dto";
import { UpdateAlbumDto } from "../module/dto/updateAlbum.dto";

@Controller("albums")
export class AlbumController {
    constructor(
        @Inject(IAlbumService) private readonly albumService: IAlbumService
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    async getAll(): Promise<AlbumDto[]> {
        return this.albumService.findAll();
    }

    @Get(":id")
    @HttpCode(HttpStatus.OK)
    async getOne(@Param("id", ParseIntPipe) id: string): Promise<AlbumDto> {
        return this.albumService.findOne(id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async createAlbum(@Body() dto: CreateAlbumDto): Promise<AlbumDto> {
        const album = this.albumService.createAlbum(dto);

        return album;
    }

    @Put(":id")
    @HttpCode(HttpStatus.OK)
    async updateAlbum(
        @Param("id") id: string,
        @Body() body: UpdateAlbumDto
    ): Promise<UpdateAlbumDto> {
        const { title, authorName, description, price, image } = body;
        if (!title && !authorName && !description && !price && !image) {
            throw new BadRequestException("At least one field is required");
        }

        const updatedAlbum = await this.albumService.updateAlbum(id, body);
        return updatedAlbum;
    }

    @Delete(":id")
    @HttpCode(HttpStatus.OK)
    async deleteAlbum(@Param("id") id: string): Promise<{ message: string }> {
        return this.albumService.deleteAlbum(id);
    }
}
