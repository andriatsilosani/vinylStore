import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ConfigurationService {
    constructor(private configService: ConfigService) {}

    get(key: string, required = true): string {
        const value = this.configService.get<string>(key);
        if (required && (value === undefined || value === '')) {
            throw new Error(`Missing environment variable: ${key}`);
        }
        return value!;
    }

    // ==============================
    // SERVER
    // ==============================
    getPort(): number {
        return Number(this.configService.get<number>('PORT', 3000));
    }

    // ==============================
    // AUTHENTICATION
    // ==============================
    getJwtSecret(): string {
        return this.get('JWT_SECRET');
    }

    // ==============================
    // DATABASE
    // ==============================
    getDatabaseUrl(): string {
        return this.get('DATABASE_URL');
    }

    // ==============================
    // GOOGLE OAUTH2
    // ==============================
    getGoogleClientId(): string {
        return this.get('GOOGLE_CLIENT_ID');
    }

    getGoogleClientSecret(): string {
        return this.get('GOOGLE_CLIENT_SECRET');
    }

    getGoogleRedirectUri(): string {
        return this.get('GOOGLE_REDIRECT_URI');
    }

    // ==============================
    // STRIPE PAYMENTS
    // ==============================
    getStripeSecretKey(): string {
        return this.get('STRIPE_SECRET_KEY');
    }

    // ==============================
    // EMAIL
    // ==============================
    getEmailHost(): string {
        return this.get('EMAIL_HOST');
    }

    getEmailPort(): number {
        return Number(this.configService.get<number>('EMAIL_PORT', 587));
    }

    getEmailSecure(): boolean {
        return this.configService.get<boolean>('EMAIL_SECURE', false);
    }

    getEmailUser(): string {
        return this.get('EMAIL_USER');
    }

    getEmailPass(): string {
        return this.get('EMAIL_PASS');
    }

    getEmailFrom(): string {
        return this.get('EMAIL_FROM');
    }

    // ==============================
    // DISCOGS (Migration)
    // ==============================
    getDiscogsToken(): string {
        return this.get('DISCOGS_TOKEN');
    }
}
