import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewEntity } from '../model/review.entity';
import { AuthModule } from '../../auth/module/auth.module';
import { ReviewService } from '../service/review.service';
import { IReviewService } from '../service/interface/review.interface';
import { ReviewController } from '../controller/review.controller';
import { VinylEntity } from '../../vinyl/model/vinyl.entity';
import { UserEntity } from '../../user/model/user.entity';
import { LogModule } from '../../log/module/log.module';
import { ConfigurationModule } from '../../config/module/config.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([ReviewEntity, VinylEntity, UserEntity]),
        AuthModule,
        LogModule,
        ConfigurationModule,
    ],
    providers: [
        {
            provide: IReviewService,
            useClass: ReviewService,
        },
        ReviewService,
    ],
    controllers: [ReviewController],
    exports: [TypeOrmModule, IReviewService],
})
export class ReviewModule {}
