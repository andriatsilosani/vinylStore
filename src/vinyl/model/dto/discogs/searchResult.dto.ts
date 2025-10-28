import { ApiProperty } from '@nestjs/swagger';
import {
    IsArray,
    IsNumber,
    IsOptional,
    IsString,
    Min,
    MaxLength,
} from 'class-validator';

export class DiscogsSearchResultDto {
    @ApiProperty({
        example: 123456,
        description: 'The unique Discogs ID for this vinyl release.',
    })
    @IsNumber()
    id!: number;

    @ApiProperty({
        example: 'Pink Floyd - The Dark Side of the Moon',
        description: 'Full title of the vinyl release as listed on Discogs.',
        maxLength: 200,
    })
    @IsString()
    @MaxLength(200)
    title!: string;

    @ApiProperty({
        example: 'https://img.discogs.com/sample-cover.jpg',
        description: 'Optional URL of the vinyl cover image.',
        required: false,
    })
    @IsOptional()
    @IsString()
    coverImage?: string;

    @ApiProperty({
        example: 1973,
        description: 'Year of the vinyl release.',
        required: false,
    })
    @IsOptional()
    @IsNumber()
    @Min(1900)
    year?: number;

    @ApiProperty({
        example: ['Rock', 'Progressive Rock'],
        description: 'List of music genres for this vinyl release.',
        required: false,
        type: [String],
    })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    genre?: string[];
}
