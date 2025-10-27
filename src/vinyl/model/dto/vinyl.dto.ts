import { UserEntity } from '../../../user/model/user.entity';
import { VinylEntity } from '../vinyl.entity';

export class VinylDto {
    title!: string;
    authorName!: string;
    description?: string;
    price!: number;
    image?: string;
    averageScore!: number;
    createdAt!: Date;
    review?: {
        firstReviewComment?: string | null;
        firstReviewUser?: string | null;
    };

    constructor(
        vinyl: VinylEntity & {
            firstReviewComment?: string | null;
            firstReviewUser?: string | null;
        }
    ) {
        this.title = vinyl.title;
        this.authorName = vinyl.authorName;
        this.description = vinyl.description;
        this.price = vinyl.price;
        this.image = vinyl.image;
        this.averageScore = vinyl.averageScore
            ? parseFloat(vinyl.averageScore.toFixed(1))
            : 0;
        this.createdAt = vinyl.createdAt;
        this.review = {
            firstReviewComment:
                vinyl.firstReviewComment ?? 'The vinyl is not reviewed',
            firstReviewUser:
                vinyl.firstReviewUser ?? 'The vinyl is not reviewed',
        };
    }
}
