import { AlbumEntity } from "../../model/album.entity";

export class AlbumDto {
    title!: string;
    authorName!: string;
    description?: string;
    price!: number;
    image?: string;
    averageScore!: number;
    createdAt!: Date;

    constructor(album: AlbumEntity) {
        this.title = album.title;
        this.authorName = album.authorName;
        this.description = album.description;
        this.price = album.price;
        this.image = album.image;
        this.averageScore = album.averageScore;
        this.createdAt = album.createdAt;
    }
}
