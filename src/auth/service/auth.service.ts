import { Repository } from 'typeorm';
import jwt from 'jsonwebtoken';
import { RegisterUserDto } from '../../user/model/dto/auth/registerUser.dto';
import { UserEntity } from '../../user/model/user.entity';
import {
    BadRequestException,
    ConflictException,
    Inject,
    Injectable,
    InternalServerErrorException,
    UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { LoginUserDto } from '../../user/model/dto/auth/loginUser.dto';
import { IAuthService } from './interface/auth.interface';
import { IGoogleUser } from '../types/auth.type';
import { UserDto } from '../../user/model/dto/user.dto';
import { JwtService } from '@nestjs/jwt';
import { AuthResponseDto } from '../../user/model/dto/auth/authResponse.dto';
import { UserRole } from '../../user/types/user.type';
import { ILogService } from '../../log/service/interface/log.interface';
import { ConfigurationService } from '../../config/service/config.service';

@Injectable()
export class AuthService extends IAuthService {
    private readonly blacklistedTokens = new Set<string>();

    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,
        private readonly jwtService: JwtService,
        @Inject(ILogService) private readonly logService: ILogService,
        private readonly config: ConfigurationService
    ) {
        super();
    }

    async registerUser(dto: RegisterUserDto): Promise<UserEntity> {
        const { firstName, lastName, avatar, email, password } = dto;

        if (!firstName || !lastName || !email || !password) {
            throw new BadRequestException('All fields are required');
        }

        const existing = await this.userRepository.findOne({
            where: { email },
        });

        if (existing) {
            throw new ConflictException(
                'User already registered with this email'
            );
        }

        const hashed = await bcrypt.hash(password, 10);

        const user = this.userRepository.create({
            firstName,
            lastName,
            avatar,
            email,
            password: hashed,
        });

        try {
            const saved = await this.userRepository.save(user);
            await this.logService.createLog('Auth', 'create', saved.id, {
                body: { ...dto, password: undefined },
                result: { id: saved.id, email: saved.email },
            });
            return saved;
        } catch (error) {
            throw new InternalServerErrorException('Failed to create user');
        }
    }

    async loginUser(dto: LoginUserDto): Promise<{ token: string }> {
        const { email, password } = dto;

        const user = await this.userRepository.findOne({ where: { email } });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        if (!user.password) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const valid = await bcrypt.compare(password, user.password);

        if (!valid) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const secret = this.config.getJwtSecret();
        if (!secret) {
            throw new InternalServerErrorException(
                'JWT_SECRET environment variable not set'
            );
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            secret,
            { expiresIn: '7d' }
        );

        await this.logService.createLog('Auth', 'update', user.id, {
            body: { email },
            result: { message: 'User logged in' },
        });

        return { token };
    }

    private blacklistToken(token: string) {
        this.blacklistedTokens.add(token);
    }

    isTokenBlacklisted(token: string): boolean {
        return this.blacklistedTokens.has(token);
    }

    async logout(token: string): Promise<{ message: string }> {
        const decoded: any = this.jwtService.decode(token);
        const userId = decoded?.id;

        this.blacklistToken(token);

        await this.logService.createLog('Auth', 'update', userId, {
            result: { message: 'User logged out' },
        });

        return { message: 'You have been logged out successfully' };
    }

    async validateGoogleUser(data: IGoogleUser): Promise<AuthResponseDto> {
        const { googleId, email, firstName, lastName, avatar } = data;

        let user = await this.userRepository.findOne({ where: { googleId } });

        if (!user) {
            user = await this.userRepository.findOne({ where: { email } });
        }

        if (!user) {
            user = this.userRepository.create({
                googleId,
                email,
                firstName,
                lastName,
                avatar,
                role: UserRole.CLIENT,
            });
            await this.userRepository.save(user);
        } else if (!user.googleId) {
            user.googleId = googleId;
            user.avatar = avatar;
            await this.userRepository.save(user);
        }

        const token = this.jwtService.sign({
            sub: user.id,
            email: user.email,
            google: true,
        });

        await this.logService.createLog('Auth', 'update', user.id, {
            result: { message: 'User logged in via Google' },
        });

        return new AuthResponseDto(user, token);
    }
}
