import { VinylEntity } from "../vinyl.entity";

export class VinylDto {
    title!: string;
    authorName!: string;
    description?: string;
    price!: number;
    image?: string;
    averageScore!: number;
    createdAt!: Date;

    constructor(vinyl: VinylEntity) {
        this.title = vinyl.title;
        this.authorName = vinyl.authorName;
        this.description = vinyl.description;
        this.price = vinyl.price;
        this.image = vinyl.image;
        this.averageScore = vinyl.averageScore;
        this.createdAt = vinyl.createdAt;
    }
}
