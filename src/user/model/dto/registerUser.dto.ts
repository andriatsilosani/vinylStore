import {
    IsEmail,
    isEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from "class-validator";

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
    profilePicture?: string;

    @IsEmail()
    @IsNotEmpty()
    email!: string;

    @IsString()
    @MinLength(6)
    @MaxLength(15)
    @IsNotEmpty()
    password!: string;
}
