import { Roles } from '../../../common/decorator/roles.decorator';
import { User } from '../../../common/decorator/user.decorator';
import { AuthorOrAdminGuard } from '../../../common/guards/author-or-admin.guard';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { CreateVinylDto } from '../../../vinyl/model/dto/createVinyl.dto';
import { UpdateVinylDto } from '../../../vinyl/model/dto/updateVinyl.dto';
import { UserRole } from '../../types/user.type';
import { IAdminService } from '../service/interface/admin.interface';
import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Inject,
    Param,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';

@Controller('admin')
@Roles(UserRole.ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
    constructor(
        @Inject(IAdminService) private readonly adminService: IAdminService
    ) {}

    @Post('vinyls')
    @HttpCode(HttpStatus.CREATED)
    async createVinyl(
        @Body() dto: CreateVinylDto,
        @User('id') adminId: string
    ) {
        return this.adminService.createVinyl(dto, adminId);
    }

    @Patch('vinyls/:id')
    @HttpCode(HttpStatus.OK)
    async updateVinyl(
        @Param('id') vinylId: string,
        @Body() dto: UpdateVinylDto,
        @User('id') adminId: string
    ) {
        const { title, authorName, description, price, image } = dto;
        if (!title && !authorName && !description && !price && !image) {
            throw new BadRequestException('At least one field is required');
        }

        return this.adminService.updateVinyl(vinylId, dto, adminId);
    }

    @Delete('vinyls/:id')
    @HttpCode(HttpStatus.OK)
    async deleteVinyl(
        @Param('id') vinylId: string,
        @User('id') adminId: string
    ) {
        return this.adminService.deleteVinyl(vinylId, adminId);
    }

    @Get('users')
    @HttpCode(HttpStatus.OK)
    async getAllUsers() {
        return this.adminService.getAllUsers();
    }

    @Delete('users/:id')
    @HttpCode(HttpStatus.OK)
    @UseGuards(AuthorOrAdminGuard)
    async deleteUser(@Param('id') userId: string, @User('id') adminId: string) {
        return this.adminService.deleteUser(userId, adminId);
    }
}
