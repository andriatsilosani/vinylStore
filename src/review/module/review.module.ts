import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewEntity } from '../model/review.entity';

@Module({
    imports: [TypeOrmModule.forFeature([ReviewEntity])],
    exports: [TypeOrmModule], 
})
export class ReviewModule {}
