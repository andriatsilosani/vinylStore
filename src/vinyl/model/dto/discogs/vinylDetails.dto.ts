import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsOptional, IsString } from "class-validator";

export class DiscogsVinylDetailsDto {
    @ApiProperty({
        example: 'The Dark Side of the Moon',
        description: 'Vinyl title extracted from Discogs details.',
    })
    @IsString()
    title!: string;

    @ApiProperty({
        example: 'Pink Floyd',
        description: 'Artist or band name for the vinyl record.',
    })
    @IsString()
    authorName!: string;

    @ApiProperty({
        example: 'A landmark album in progressive rock history.',
        description: 'Optional description or notes from Discogs.',
    })
    @IsString()
    description?: string;

    @ApiProperty({
        example: 39.99,
        description: 'Randomly generated price in USD for the vinyl.',
    })
    @IsNumber()
    price!: number;

    @ApiProperty({
        example: 'https://img.discogs.com/cover.jpg',
        description: 'Optional cover image URL for the vinyl.',
        required: false,
    })
    @IsOptional()
    @IsString()
    image?: string;
}
