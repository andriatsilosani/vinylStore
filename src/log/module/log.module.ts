import { forwardRef, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthController } from '../../auth/controller/auth.controller';
import { AuthService } from '../../auth/service/auth.service';
import { ILogService } from '../service/interface/log.interface';
import { LogService } from '../service/log.service';
import { LogController } from '../controller/log.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemLogEntity } from '../model/log.entity';
import { AuthModule } from '../../auth/module/auth.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([SystemLogEntity]),
        forwardRef(() => AuthModule),
    ],
    controllers: [LogController],
    providers: [
        {
            provide: ILogService,
            useClass: LogService,
        },
    ],
    exports: [ILogService],
})
export class LogModule {}
