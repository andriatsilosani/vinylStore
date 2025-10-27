import {
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Max,
    Min,
} from 'class-validator';

export class CreateReviewDto {
    @IsString()
    @IsOptional()
    comment?: string;

    @IsInt()
    @Min(1)
    @Max(10)
    @IsOptional()
    score?: number;

    @IsString()
    @IsNotEmpty()
    vinylId!: string;
}
