import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorator/roles.decorator';
import { UserRole } from '../../user/types/user.type';
import { ILogService } from '../service/interface/log.interface';

@Controller('admin/logs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class LogController {
    constructor(
        @Inject(ILogService) private readonly logService: ILogService
    ) {}

    @Get()
    async getAllLogs() {
        return this.logService.findAll();
    }
}
