import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginUserDto {
    @ApiProperty({
        example: 'JohnDoe@example.com',
        description: 'Email address',
    })
    @IsEmail()
    @IsNotEmpty()
    email!: string;

    @ApiProperty({ example: 'StrongPassword123', description: 'password' })
    @IsString()
    @IsNotEmpty()
    password!: string;
}
