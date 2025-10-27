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
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    title!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    authorName!: string;

    @IsNumber()
    @IsNotEmpty()
    @Type(() => Number)
    price!: number;

    @IsString()
    @IsOptional()
    @MaxLength(500)
    description?: string;

    @IsString()
    @IsOptional()
    image?: string;

    @IsUUID()
    @IsOptional()
    ownerId?: string;
}
