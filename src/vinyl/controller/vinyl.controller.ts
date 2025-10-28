import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    BadRequestException,
    HttpCode,
    HttpStatus,
    Inject,
    Put,
    UseGuards,
    Query,
} from '@nestjs/common';
import { CreateVinylDto } from '../model/dto/createVinyl.dto';
import { IVinylService } from '../service/interface/IVinylService.interface';
import { VinylDto } from '../model/dto/vinyl.dto';
import { UpdateVinylDto } from '../model/dto/updateVinyl.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { VinylEntity } from '../model/vinyl.entity';
import { User } from '../../common/decorator/user.decorator';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { IPaginationResponse } from '../../common/types/pagination.interface';
import { PaginationVinylDto } from '../../common/dto/pagination-vinyl.dto';

@ApiTags('Vinyls')
@Controller('vinyls')
export class VinylController {
    constructor(
        @Inject(IVinylService) private readonly vinylService: IVinylService
    ) {}

    @Get('search')
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('access-token')
    @ApiOperation({
        summary: 'Search vinyl records (authenticated)',
        description:
            'Search for vinyls by title or author name. Requires authentication.',
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'List of vinyls matching the search query.',
        type: VinylDto,
        isArray: true,
    })
    async search(
        @Query('query') query: string,
        @Query() pagination: PaginationVinylDto
    ): Promise<IPaginationResponse<VinylDto>> {
        return this.vinylService.searchVinyls(query, pagination);
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Get all vinyl records' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'List of all vinyl records retrieved successfully',
        type: [VinylEntity],
    })
    async getAll(
        @Query() pagination: PaginationVinylDto
    ): Promise<IPaginationResponse<VinylDto>> {
        return this.vinylService.findAll(pagination);
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Get a specific vinyl by ID' })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Vinyl record found successfully',
        type: VinylDto,
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Vinyl not found',
    })
    async getOne(@Param('id') id: string): Promise<VinylDto> {
        return this.vinylService.findOne(id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('access-token')
    @ApiOperation({
        summary: 'Create a new vinyl record (requires authentication)',
    })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Vinyl record created successfully',
        type: VinylDto,
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'Invalid input data',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized: Missing or invalid token',
    })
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
    @ApiBearerAuth('access-token')
    @ApiOperation({
        summary: 'Update a vinyl record (requires authentication)',
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Vinyl record updated successfully',
        type: VinylDto,
    })
    @ApiResponse({
        status: HttpStatus.BAD_REQUEST,
        description: 'At least one field must be provided',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized: Missing or invalid token',
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Vinyl not found',
    })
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
    @ApiBearerAuth('access-token')
    @ApiOperation({
        summary: 'Delete a vinyl record (requires authentication)',
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Vinyl record deleted successfully',
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized: Missing or invalid token',
    })
    @ApiResponse({
        status: HttpStatus.NOT_FOUND,
        description: 'Vinyl not found',
    })
    async deleteVinyl(
        @Param('id') id: string,
        @User('id') userId: string
    ): Promise<{ message: string }> {
        return this.vinylService.deleteVinyl(id, userId);
    }
}
