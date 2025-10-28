import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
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
import { VinylDto } from '../../../vinyl/model/dto/vinyl.dto';
import { UserDto } from '../../model/dto/user.dto';

@ApiTags('Admin')
@ApiBearerAuth('access-token')
@Controller('admin')
@Roles(UserRole.ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
    constructor(
        @Inject(IAdminService) private readonly adminService: IAdminService
    ) {}

    @Post('vinyls')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Create a new vinyl record (Admin only)' })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Vinyl successfully created',
        type: VinylDto,
    })
    async createVinyl(
        @Body() dto: CreateVinylDto,
        @User('id') adminId: string
    ) {
        return this.adminService.createVinyl(dto, adminId);
    }

    @Patch('vinyls/:id')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Update an existing vinyl record (Admin only)' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Vinyl updated successfully',
        type: VinylDto,
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'No fields provided',
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Vinyl not found',
    })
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
    @ApiOperation({ summary: 'Delete a vinyl record (Admin only)' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Vinyl deleted successfully',
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Vinyl not found',
    })
    async deleteVinyl(
        @Param('id') vinylId: string,
        @User('id') adminId: string
    ) {
        return this.adminService.deleteVinyl(vinylId, adminId);
    }

    @Get('users')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Retrieve all users (Admin only)' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'List of all registered users',
        type: [UserDto],
    })
    async getAllUsers() {
        return this.adminService.getAllUsers();
    }

    @Delete('users/:id')
    @HttpCode(HttpStatus.OK)
    @UseGuards(AuthorOrAdminGuard)
    @ApiOperation({ summary: 'Delete a user account (Admin or Author)' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'User deleted successfully',
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Forbidden: not authorized',
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'User not found',
    })
    async deleteUser(@Param('id') userId: string, @User('id') adminId: string) {
        return this.adminService.deleteUser(userId, adminId);
    }
}
