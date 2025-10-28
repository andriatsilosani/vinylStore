import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../../user/model/user.entity';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from '../controller/auth.controller';
import { AuthService } from '../service/auth.service';
import { IAuthService } from '../service/interface/auth.interface';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PassportModule } from '@nestjs/passport';
import { GoogleStrategy } from '../strategies/google.strategy';
import { LogModule } from '../../log/module/log.module';
import { ConfigurationService } from '../../config/service/config.service';
import { ConfigurationModule } from '../../config/module/config.module';

@Module({
    imports: [
        ConfigurationModule,
        TypeOrmModule.forFeature([UserEntity]),
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.registerAsync({
            imports: [ConfigurationModule],
            inject: [ConfigurationService],
            useFactory: (config: ConfigurationService) => ({
                secret: config.getJwtSecret(),
                signOptions: { expiresIn: '7d' },
            }),
        }),
        LogModule,
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        GoogleStrategy,
        {
            provide: IAuthService,
            useClass: AuthService,
        },
        JwtAuthGuard,
    ],
    exports: [IAuthService, JwtModule, JwtAuthGuard, PassportModule],
})
export class AuthModule {}
