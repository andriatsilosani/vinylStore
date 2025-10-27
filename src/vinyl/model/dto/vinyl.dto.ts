import { UserEntity } from '../../../user/model/user.entity';
import { VinylEntity } from '../vinyl.entity';

export class VinylDto {
    title!: string;
    authorName!: string;
    description?: string;
    price!: number;
    image?: string;
    owner?: {
        firstName: string;
        lastName: string;
        email: string;
    };
    averageScore!: number;
    createdAt!: Date;

    constructor(vinyl: VinylEntity) {
        this.title = vinyl.title;
        this.authorName = vinyl.authorName;
        this.description = vinyl.description;
        this.price = vinyl.price;
        this.image = vinyl.image;
        if (vinyl.owner) {
            this.owner = {
                firstName: vinyl.owner.firstName ?? '',
                lastName: vinyl.owner.lastName ?? '',
                email: vinyl.owner.email ?? '',
            };
        }
        this.averageScore = vinyl.averageScore
            ? parseFloat(vinyl.averageScore.toFixed(1))
            : 0;
        this.createdAt = vinyl.createdAt;
    }
}
