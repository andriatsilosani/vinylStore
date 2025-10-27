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
} from '@nestjs/common';
import { IClientService } from '../service/interface/client.interface';
import { User } from '../../../common/decorator/user.decorator';
import { IUserTokenPayload } from '../../../common/types/jwt-auth.interface';
import { UpdateUserDto } from '../../model/dto/user/updateUser.dto';

@Controller('user')
@UseGuards(JwtAuthGuard)
export class ClientController {
    constructor(
        @Inject(IClientService) private readonly clientService: IClientService
    ) {}

    @Get('profile')
    async getProfile(@User() user: IUserTokenPayload) {
        return this.clientService.getProfile(user.id);
    }

    @Patch('profile')
    async updateProfile(
        @User() user: IUserTokenPayload,
        @Body() dto: UpdateUserDto
    ) {
        return this.clientService.updateProfile(user.id, dto);
    }

    @Delete('profile')
    async deleteProfile(@User('id') userId: string) {
        return this.clientService.deleteProfile(userId);
    }
}
