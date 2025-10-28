import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiParam,
    ApiQuery,
    ApiBearerAuth,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorator/roles.decorator';
import { UserRole } from '../../user/types/user.type';
import { DiscogsSearchResultDto } from '../../vinyl/model/dto/discogs/searchResult.dto';
import { DiscogsVinylDetailsDto } from '../../vinyl/model/dto/discogs/vinylDetails.dto';
import {
    Controller,
    Get,
    Param,
    Post,
    UseGuards,
    Query,
    HttpStatus,
    HttpCode,
    Inject,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { IDiscogsService } from '../service/interface/discogs.interface';
import { VinylService } from '../../vinyl/service/vinyl.service';
import { User } from '../../common/decorator/user.decorator';
import { UserEntity } from '../../user/model/user.entity';

@ApiTags('Discogs')
@ApiBearerAuth('access-token')
@Controller('vinyl/discogs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VinylDiscogsController {
    constructor(
        @Inject(IDiscogsService)
        private readonly discogsService: IDiscogsService,
        private readonly vinylService: VinylService
    ) {}

    @Get('search')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Search for vinyl records on Discogs (Admin only)',
    })
    @ApiQuery({
        name: 'query',
        type: String,
        description: 'Search term for Discogs vinyl releases',
        example: 'Pink Floyd',
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'List of matching vinyl records from Discogs',
        type: [DiscogsSearchResultDto],
    })
    @Roles(UserRole.ADMIN)
    async search(@Query('query') query: string) {
        return this.discogsService.searchVinyls(query);
    }

    @Post('add/:id')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Add a specific Discogs vinyl to the system (Admin only)',
    })
    @ApiParam({
        name: 'id',
        type: Number,
        description: 'Discogs release ID to import into the system',
        example: 249504,
    })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Vinyl successfully imported and added to the store',
        type: DiscogsVinylDetailsDto,
    })
    @Roles(UserRole.ADMIN)
    async addFromDiscogs(@Param('id') id: number, @User() user: UserEntity) {
        const details = await this.discogsService.getVinylDetails(id);
        return this.vinylService.createVinyl(details, user.id);
    }
}
