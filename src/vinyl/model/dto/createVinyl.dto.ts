import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
} from 'class-validator';

export class CreateVinylDto {
    @ApiProperty({
        example: 'Dark Side of the Moon',
        description: 'Title of the vinyl record',
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    title!: string;

    @ApiProperty({
        example: 'Pink Floyd',
        description: 'Author or artist of the vinyl',
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    authorName!: string;

    @ApiProperty({ example: 39.99, description: 'Price of the vinyl in USD' })
    @IsNumber()
    @IsNotEmpty()
    @Type(() => Number)
    price!: number;

    @ApiPropertyOptional({
        example: 'Classic 1973 progressive rock album',
        description: 'Short description of the vinyl',
    })
    @IsString()
    @IsOptional()
    @MaxLength(500)
    description?: string;

    @ApiPropertyOptional({
        example: 'https://example.com/cover.jpg',
        description: 'Cover image URL',
    })
    @IsString()
    @IsOptional()
    image?: string;

    @ApiPropertyOptional({
        example: 'e8b5a7e3-84a4-4a44-b93a-b36d1e7d8a77',
        description: 'Owner ID of the vinyl',
    })
    @IsUUID()
    @IsOptional()
    ownerId?: string;
}
