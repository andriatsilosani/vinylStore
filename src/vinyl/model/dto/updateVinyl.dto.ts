import { IsString, IsOptional, MaxLength, IsNumber } from "class-validator";
import { Type } from "class-transformer";

export class UpdateVinylDto {
    @IsString()
    @IsOptional()
    @MaxLength(100)
    title?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    authorName?: string;

    @IsString()
    @IsOptional()
    @MaxLength(500)
    description?: string;

    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    price?: number;

    @IsString()
    @IsOptional()
    image?: string;
}
