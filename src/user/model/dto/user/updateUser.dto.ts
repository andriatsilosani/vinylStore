import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class UpdateUserDto {
    @ApiPropertyOptional({ example: 'Jojn', description: 'firstname' })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    firstName?: string;

    @ApiPropertyOptional({
        example: 'Doe',
        description: 'lastname',
    })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    lastName?: string;

    @ApiPropertyOptional({
        example: 'https://example.com/avatar.jpg',
        description: 'Profile image URL (optional)',
    })
    @IsOptional()
    @IsString()
    @IsUrl({}, { message: 'Avatar must be a valid URL' })
    avatar?: string;
}
