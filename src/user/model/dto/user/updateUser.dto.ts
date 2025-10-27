import { IsOptional, IsString, IsUrl, MaxLength } from "class-validator";

export class UpdateUserDto {
    @IsOptional()
    @IsString()
    @MaxLength(50)
    firstName?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    lastName?: string;

    @IsOptional()
    @IsString()
    @IsUrl({}, { message: 'Avatar must be a valid URL' })
    avatar?: string;
}
