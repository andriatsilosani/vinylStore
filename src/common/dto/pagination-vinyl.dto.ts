import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Min } from 'class-validator';

export class PaginationVinylDto {
    @ApiPropertyOptional({ example: 1, description: 'Page number (default 1)' })
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @IsOptional()
    page: number = 1;

    @ApiPropertyOptional({
        example: 10,
        description: 'Items per page (default 10)',
    })
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @IsOptional()
    limit: number = 10;

    @ApiPropertyOptional({
        example: 'price',
        enum: ['price', 'title', 'authorName'],
        description: 'Field to sort by',
    })
    @IsOptional()
    @IsIn(['price', 'title', 'authorName'])
    sortBy?: 'price' | 'title' | 'authorName';

    @ApiPropertyOptional({
        example: 'ASC',
        enum: ['ASC', 'DESC'],
        description: 'Sort order',
    })
    @IsOptional()
    @IsIn(['ASC', 'DESC'])
    order: 'ASC' | 'DESC' = 'ASC';
}
