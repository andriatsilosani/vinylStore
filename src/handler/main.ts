import { NestFactory } from "@nestjs/core";
import { AppModule } from "../module/app.module";
import { ConfigurationService } from "../config/service/config.service";

async function bootstrap() {
    try {
        const app = await NestFactory.create(AppModule);

        const config = app.get(ConfigurationService);

        const port = config.getPort();

        await app.listen(port);
        console.log(`Vinyl Store API is running on http://localhost:${port}`);
    } catch (err) {
        console.error("Startup error:", err);
    }
}

bootstrap();
