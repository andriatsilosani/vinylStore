import { ApiProperty } from '@nestjs/swagger';
import { UserEntity } from '../../../user/model/user.entity';
import { VinylEntity } from '../vinyl.entity';

export class VinylDto {
    @ApiProperty({
        example: 'Abbey Road',
        description: 'Title of the vinyl record',
    })
    title!: string;

    @ApiProperty({
        example: 'The Beatles',
        description: 'Artist or author name',
    })
    authorName!: string;

    @ApiProperty({
        example: 'One of the most iconic albums ever released',
        required: false,
    })
    description?: string;

    @ApiProperty({ example: 29.99, description: 'Vinyl price in USD' })
    price!: number;

    @ApiProperty({
        example: 'https://example.com/abbey-road.jpg',
        required: false,
    })
    image?: string;

    @ApiProperty({
        example: 4.7,
        description: 'Average review score across all reviews',
    })
    averageScore!: number;

    @ApiProperty({
        example: '2025-10-28T08:45:00.000Z',
        description: 'Date when the vinyl was added',
    })
    createdAt!: Date;

    @ApiProperty({
        example: {
            firstReviewComment: 'Amazing album with deep soundscapes',
            firstReviewUser: 'john_doe',
        },
        description: 'First review comment and reviewer name',
    })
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
