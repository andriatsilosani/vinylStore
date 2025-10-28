import { ApiProperty } from '@nestjs/swagger';
import {
    IsEmail,
    isEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUrl,
    MaxLength,
    MinLength,
} from 'class-validator';

export class RegisterUserDto {
    @ApiProperty({ example: 'John', description: 'firstname' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    firstName!: string;

    @ApiProperty({ example: 'Doe', description: 'lastname' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    lastName!: string;

    @ApiProperty({
        example: 'https://example.com/avatar.jpg',
        description: 'Profile picture URL',
        required: false,
    })
    @IsString()
    @IsOptional()
    @IsUrl({}, { message: 'Avatar must be a valid URL' })
    avatar?: string;

    @ApiProperty({
        example: 'JohnDoe@example.com',
        description: 'Email address',
    })
    @IsEmail()
    @IsNotEmpty()
    email!: string;

    @ApiProperty({
        example: 'StrongPassword123',
        description: 'Password (6–15 characters)',
        minLength: 6,
        maxLength: 15,
    })
    @IsString()
    @MinLength(6)
    @MaxLength(15)
    @IsNotEmpty()
    password!: string;
}
