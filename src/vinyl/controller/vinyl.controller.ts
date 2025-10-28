import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    ParseIntPipe,
    BadRequestException,
    HttpCode,
    HttpStatus,
    Inject,
    Put,
    UseGuards,
} from '@nestjs/common';
import { CreateVinylDto } from '../model/dto/createVinyl.dto';
import { IVinylService } from '../service/interface/IVinylService.interface';
import { VinylDto } from '../model/dto/vinyl.dto';
import { UpdateVinylDto } from '../model/dto/updateVinyl.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { VinylEntity } from '../model/vinyl.entity';
import { User } from '../../common/decorator/user.decorator';

@Controller('vinyls')
export class VinylController {
    constructor(
        @Inject(IVinylService) private readonly vinylService: IVinylService
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    async getAll(): Promise<VinylEntity[]> {
        return this.vinylService.findAll();
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    async getOne(@Param('id') id: string): Promise<VinylDto> {
        return this.vinylService.findOne(id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @UseGuards(JwtAuthGuard)
    async createVinyl(
        @Body() dto: CreateVinylDto,
        @User('id') userId: string
    ): Promise<VinylDto> {
        const vinyl = this.vinylService.createVinyl(dto, userId);

        return vinyl;
    }

    @Put(':id')
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async updateVinyl(
        @Param('id') id: string,
        @Body() body: UpdateVinylDto,
        @User('id') userId: string
    ): Promise<UpdateVinylDto> {
        const { title, authorName, description, price, image } = body;
        if (!title && !authorName && !description && !price && !image) {
            throw new BadRequestException('At least one field is required');
        }

        const updatedVinyl = await this.vinylService.updateVinyl(
            id,
            body,
            userId
        );
        return updatedVinyl;
    }

    @Delete(':id')
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async deleteVinyl(
        @Param('id') id: string,
        @User('id') userId: string
    ): Promise<{ message: string }> {
        return this.vinylService.deleteVinyl(id, userId);
    }
}
