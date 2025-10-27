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
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    firstName!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    lastName!: string;

    @IsString()
    @IsOptional()
    @IsUrl({}, { message: 'Avatar must be a valid URL' })
    avatar?: string;

    @IsEmail()
    @IsNotEmpty()
    email!: string;

    @IsString()
    @MinLength(6)
    @MaxLength(15)
    @IsNotEmpty()
    password!: string;
}
