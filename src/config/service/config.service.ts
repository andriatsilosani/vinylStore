import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class ConfigurationService {
    constructor(private configService: ConfigService) {}

    get(key: string): string {
        return this.configService.get<string>(key)!;
    }

    getPort(): number {
        return Number(this.configService.get<number>("PORT")) || 3000;
    }

    getJwtSecret(): string {
        return this.get("JWT_SECRET");
    }

    getDatabaseUrl(): string {
        return this.configService.get<string>("DATABASE_URL")!;
    }
}
