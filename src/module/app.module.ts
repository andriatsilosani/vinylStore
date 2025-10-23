import { Controller, Get, Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigurationService } from "../config/service/config.service";
import { ConfigurationModule } from "../config/module/config.module";

@Module({
    imports: [
        ConfigurationModule,
        TypeOrmModule.forRootAsync({
            imports: [ConfigurationModule],
            inject: [ConfigurationService],
            useFactory: (config: ConfigurationService) => ({
                type: "postgres",
                url: config.getDatabaseUrl(),
                autoLoadEntities: true,
                synchronize: true,
            }),
        }),
    ],
})
export class AppModule {}
