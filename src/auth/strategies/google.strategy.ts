import { Injectable, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import {
    Profile,
    Strategy,
    StrategyOptions,
    VerifyCallback,
} from 'passport-google-oauth20';
import { IAuthService } from '../service/interface/auth.interface';
import { AuthResponseDto } from '../../user/model/dto/auth/authResponse.dto';
import { IGoogleUser } from '../types/auth.type';
import { ConfigurationService } from '../../config/service/config.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(
        @Inject(IAuthService) private readonly authService: IAuthService,
        private readonly config: ConfigurationService
    ) {
        const options: StrategyOptions = {
            clientID: config.getGoogleClientId(),
            clientSecret: config.getGoogleClientSecret(),
            callbackURL: config.getGoogleRedirectUri(),

            scope: ['email', 'profile'],
        };
        console.log('GOOGLE_CLIENT_ID:', config.getGoogleClientId());

        super(options);
    }

    async validate(
        accessToken: string,
        refreshToken: string,
        profile: Profile
    ): Promise<IGoogleUser> {
        return {
            googleId: profile.id,
            email: profile.emails?.[0]?.value ?? '',
            firstName: profile.name?.givenName ?? '',
            lastName: profile.name?.familyName ?? '',
            avatar: profile.photos?.[0]?.value ?? '',
        };
    }
}
