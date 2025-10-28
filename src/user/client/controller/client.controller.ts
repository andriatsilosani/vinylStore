import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import {
    Controller,
    UseGuards,
    Inject,
    Get,
    Req,
    Body,
    Patch,
    Delete,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { IClientService } from '../service/interface/client.interface';
import { User } from '../../../common/decorator/user.decorator';
import { IUserTokenPayload } from '../../../common/types/jwt-auth.type';
import { UpdateUserDto } from '../../model/dto/user/updateUser.dto';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { UserDto } from '../../model/dto/user.dto';
import { VinylDto } from '../../../vinyl/model/dto/vinyl.dto';

@ApiTags('User')
@ApiBearerAuth('access-token')
@Controller('user')
@UseGuards(JwtAuthGuard)
export class ClientController {
    userService: any;
    constructor(
        @Inject(IClientService) private readonly clientService: IClientService
    ) {}

    @Get('profile')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Retrieve authenticated user profile' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Profile retrieved successfully',
        type: UserDto,
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized: Missing or invalid token',
    })
    async getProfile(@User() user: IUserTokenPayload) {
        return this.clientService.getProfile(user.id);
    }

    @Patch('profile')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Update authenticated user profile' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Profile updated successfully',
        type: UserDto,
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Validation error or bad data',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized: Missing or invalid token',
    })
    async updateProfile(
        @User() user: IUserTokenPayload,
        @Body() dto: UpdateUserDto
    ) {
        return this.clientService.updateProfile(user.id, dto);
    }

    @Delete('profile')
    @ApiOperation({ summary: 'Delete authenticated user profile' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'User account deleted successfully',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized: Missing or invalid token',
    })
    @HttpCode(HttpStatus.OK)
    async deleteProfile(@User('id') userId: string) {
        return this.clientService.deleteProfile(userId);
    }

    @Get('me/purchases')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    @ApiBearerAuth('access-token')
    @ApiOperation({
        summary: 'Get all vinyls purchased by the authenticated user',
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'List of purchased vinyls',
        type: [VinylDto],
    })
    async getPurchasedVinyls(@User('id') userId: string) {
        return this.clientService.getPurchasedVinyls(userId);
    }
}
