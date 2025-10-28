import {
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Inject,
    UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorator/roles.decorator';
import { UserRole } from '../../user/types/user.type';
import { ILogService } from '../service/interface/log.interface';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';

@ApiTags('Admin Logs')
@ApiBearerAuth('access-token')
@Controller('admin/logs')
@Roles(UserRole.ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
export class LogController {
    constructor(
        @Inject(ILogService) private readonly logService: ILogService
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Retrieve all system logs (Admin only)' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'List of all logs retrieved successfully',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized: Missing or invalid token',
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Forbidden: Requires ADMIN role',
    })
    async getAllLogs() {
        return this.logService.findAll();
    }
}
