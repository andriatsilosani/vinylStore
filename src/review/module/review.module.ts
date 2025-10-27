import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewEntity } from '../model/review.entity';
import { AuthModule } from '../../auth/module/auth.module';
import { ReviewService } from '../service/review.service';
import { IReviewService } from '../service/interface/review.interface';
import { ReviewController } from '../controller/review.controller';
import { VinylEntity } from '../../vinyl/model/vinyl.entity';
import { UserEntity } from '../../user/model/user.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([ReviewEntity, VinylEntity, UserEntity]),
        AuthModule,
    ],
    providers: [
        {
            provide: IReviewService,
            useClass: ReviewService,
        },
        ReviewService,
    ],
    controllers: [ReviewController],
    exports: [TypeOrmModule, IReviewService, ReviewService],
})
export class ReviewModule {}
