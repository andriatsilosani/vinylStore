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
import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { ReviewDto } from '../model/dto/review.dto';
import { IPaginationResponse } from '../../common/types/pagination.interface';
import { PaginationReviewDto } from '../../common/dto/pagination-review.dto';

@ApiTags('Reviews')
@Controller('reviews')
export class ReviewController {
    constructor(
        @Inject(IReviewService) private readonly reviewService: IReviewService
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('access-token')
    @ApiOperation({
        summary: 'Create a new review for a vinyl (requires authentication)',
    })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Review successfully created',
        type: ReviewDto,
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid input or vinyl not found',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized: Missing or invalid token',
    })
    async createReview(
        @User('id') userId: string,
        @Body() dto: CreateReviewDto
    ) {
        return this.reviewService.createReview(userId, dto);
    }

    @Get('vinyl/:vinylId')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Get all reviews for a specific vinyl' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'List of reviews retrieved successfully',
        type: [ReviewDto],
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Vinyl not found',
    })
    async getReviews(
        @Param('vinylId') vinylId: string,
        @Query() pagination: PaginationReviewDto
    ): Promise<IPaginationResponse<ReviewDto>> {
        return this.reviewService.getReviews(vinylId, pagination);
    }

    @Delete('vinyl/:id')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    @ApiBearerAuth('access-token')
    @ApiOperation({ summary: 'Delete a review (requires authentication)' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Review deleted successfully',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized: Missing or invalid token',
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Forbidden: Cannot delete others’ reviews',
    })
    async deleteReview(
        @Param('id') reviewId: string,
        @User() user: UserEntity
    ) {
        return this.reviewService.deleteReview(reviewId, user);
    }
}
