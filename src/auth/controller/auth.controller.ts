import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Inject,
    Post,
    Req,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import { IAuthService } from '../service/interface/auth.interface';
import { RegisterUserDto } from '../../user/model/dto/auth/registerUser.dto';
import { UserDto } from '../../user/model/dto/user.dto';
import { LoginUserDto } from '../../user/model/dto/auth/loginUser.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Request } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { AuthResponseDto } from '../../user/model/dto/auth/authResponse.dto';
import { IGoogleUser } from '../types/auth.type';

@Controller('auth')
export class AuthController {
    constructor(
        @Inject(IAuthService) private readonly authService: IAuthService
    ) {}

    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    async registerUser(@Body() body: RegisterUserDto) {
        const user = await this.authService.registerUser(body);
        return {
            message: 'User registered successfully',
            user: new UserDto(user),
        };
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    async loginUser(@Body() body: LoginUserDto) {
        const token = await this.authService.loginUser(body);
        return { message: 'Login successful', token };
    }

    @UseGuards(JwtAuthGuard)
    @Post('logout')
    logout(@Req() request: Request) {
        const token = request.headers.authorization?.split(' ')[1];
        if (!token) {
            throw new UnauthorizedException('Missing authorization token');
        }
        return this.authService.logout(token);
    }

    @Get('google')
    @UseGuards(AuthGuard('google'))
    async googleAuth(): Promise<void> {}

    @Get('google/callback')
    @UseGuards(AuthGuard('google'))
    async googleAuthRedirect(@Req() req: Request): Promise<AuthResponseDto> {
        const user = req.user as IGoogleUser;

        return this.authService.validateGoogleUser({
            googleId: user.googleId,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            avatar: user.avatar,
        });
    }
}
