import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Inject,
    Param,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { IReviewService } from '../service/interface/review.interface';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { User } from '../../common/decorator/user.decorator';
import { CreateReviewDto } from '../model/dto/createReview.dto';
import { UserEntity } from '../../user/model/user.entity';

@Controller('reviews')
export class ReviewController {
    constructor(
        @Inject(IReviewService) private readonly reviewService: IReviewService
    ) {}

    @UseGuards(JwtAuthGuard)
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async createReview(
        @User('id') userId: string,
        @Body() dto: CreateReviewDto
    ) {
        return this.reviewService.createReview(userId, dto);
    }

    @Get('vinyl/:vinylId')
    @HttpCode(HttpStatus.OK)
    async getReviews(@Param('vinylId') vinylId: string) {
        return this.reviewService.getReviews(vinylId);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('vinyl/:id')
    @HttpCode(HttpStatus.OK)
    async deleteReview(
        @Param('id') reviewId: string,
        @User() user: UserEntity
    ) {
        return this.reviewService.deleteReview(reviewId, user);
    }
}
