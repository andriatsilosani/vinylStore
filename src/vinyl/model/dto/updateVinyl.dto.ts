import { IsString, IsOptional, MaxLength, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateVinylDto {
    @ApiPropertyOptional({
        example: 'Wish You Were Here',
        description: 'Updated vinyl title',
    })
    @IsString()
    @IsOptional()
    @MaxLength(100)
    title?: string;

    @ApiPropertyOptional({
        example: 'Pink Floyd',
        description: 'Updated author name',
    })
    @IsString()
    @IsOptional()
    @MaxLength(50)
    authorName?: string;

    @ApiPropertyOptional({
        example: 'Follow-up album to Dark Side of the Moon',
        description: 'Updated vinyl description',
    })
    @IsString()
    @IsOptional()
    @MaxLength(500)
    description?: string;

    @ApiPropertyOptional({
        example: 45.99,
        description: 'Updated price in USD',
    })
    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    price?: number;

    @ApiPropertyOptional({
        example: 'https://example.com/new-cover.jpg',
        description: 'Updated image URL',
    })
    @IsString()
    @IsOptional()
    image?: string;
}
