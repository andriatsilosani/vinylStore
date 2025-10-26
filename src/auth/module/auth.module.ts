import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserEntity } from "../../user/model/user.entity";
import { JwtModule } from "@nestjs/jwt";
import { AuthController } from "../controller/auth.controller";
import { AuthService } from "../service/auth.service";
import { IAuthService } from "../service/interface/auth.interface";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";

@Module({
    imports: [
        TypeOrmModule.forFeature([UserEntity]),
        JwtModule.register({
            secret: process.env.JWT_SECRET || "default_secret",
            signOptions: { expiresIn: "7d" },
        }),
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        {
            provide: IAuthService,
            useClass: AuthService,
        },
        JwtAuthGuard,
    ],
    exports: [IAuthService, JwtModule, JwtAuthGuard],
})
export class AuthModule {}
