import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Max,
    Min,
} from 'class-validator';

export class CreateReviewDto {
    @ApiPropertyOptional({
        example: 'An absolute masterpiece with flawless production.',
        description: 'Optional comment text for the vinyl review',
    })
    @IsString()
    @IsOptional()
    comment?: string;

    @ApiPropertyOptional({
        example: 9,
        description: 'Score for the vinyl (1–10)',
        minimum: 1,
        maximum: 10,
    })
    @IsInt()
    @Min(1)
    @Max(10)
    @IsOptional()
    score?: number;

    @ApiProperty({
        example: 'b91d2491-2a4f-4e3c-ae7f-bf22c6d5e7d8',
        description: 'The ID of the vinyl being reviewed',
    })
    @IsString()
    @IsNotEmpty()
    vinylId!: string;
}
