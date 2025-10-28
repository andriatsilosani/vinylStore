import { ApiProperty } from '@nestjs/swagger';
import { ReviewEntity } from '../review.entity';

export class ReviewDto {
    @ApiProperty({
        example: 'Amazing album with deep, immersive sound!',
        required: false,
    })
    comment?: string;

    @ApiProperty({
        example: 9,
        description: 'Score given to the vinyl (1–10)',
        required: false,
    })
    score?: number;

    @ApiProperty({
        example: '2025-10-28T08:30:00.000Z',
        description: 'Date when the review was created',
    })
    createdAt: Date;

    @ApiProperty({
        example: { title: 'Abbey Road', authorName: 'The Beatles' },
        description: 'The reviewed vinyl details',
    })
    vinyl: {
        title: string;
        authorName: string;
    };

    @ApiProperty({
        example: { firstName: 'John', lastName: 'Doe' },
        description: 'The user who created the review',
    })
    user: {
        firstName: string;
        lastName: string;
    };

    constructor(review: ReviewEntity) {
        this.comment = review.comment;
        this.score = review.score;
        this.createdAt = review.createdAt;

        this.vinyl = {
            title: review.vinyl?.title ?? '',
            authorName: review.vinyl?.authorName ?? '',
        };
        this.user = {
            firstName: review.user?.firstName ?? '',
            lastName: review.user?.lastName ?? '',
        };
    }
}
