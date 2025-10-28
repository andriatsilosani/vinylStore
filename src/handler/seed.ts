import { NestFactory } from '@nestjs/core';
import { AppModule } from '../module/app.module';
import { ConfigurationService } from '../config/service/config.service';
import { DataSource } from 'typeorm';
import { seedVinylsFromDiscogs } from '../database/seeds/vinyl.discogs.seed';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const config = app.get(ConfigurationService);
    const dataSource = app.get(DataSource);

    const token = config.getDiscogsToken();
    if (!token) {
        console.error('Missing DISCOGS_TOKEN in .env');
        await app.close();
        return;
    }

    await seedVinylsFromDiscogs(dataSource, token);
    await app.close();
}

bootstrap();
