import { NestFactory } from '@nestjs/core';
import { AppModule } from '../module/app.module';
import { ConfigurationService } from '../config/service/config.service';
import { setupSwagger } from '../config/swagger/swagger.config';

async function bootstrap() {
    try {
        const app = await NestFactory.create(AppModule);

        const config = app.get(ConfigurationService);
        const port = config.getPort();

        setupSwagger(app);

        await app.listen(port);
        console.log(`Vinyl Store API is running on http://localhost:${port}`);
        console.log(
            `Swagger Docs available at http://localhost:${port}/api/docs`
        );
    } catch (err) {
        console.error('Startup error:', err);
    }
}

bootstrap();
