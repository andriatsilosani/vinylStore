import { ReviewEntity } from '../review.entity';

export class ReviewDto {
    comment?: string;
    score?: number;
    createdAt: Date;
    vinyl: {
        title: string;
        authorName: string;
    };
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
