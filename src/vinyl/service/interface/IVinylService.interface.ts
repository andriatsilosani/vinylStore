import { VinylEntity } from '../../model/vinyl.entity';
import { VinylDto } from '../../model/dto/vinyl.dto';
import { CreateVinylDto } from '../../model/dto/createVinyl.dto';
import { UpdateVinylDto } from '../../model/dto/updateVinyl.dto';
import { PaginationVinylDto } from '../../../common/dto/pagination-vinyl.dto';
import { IPaginationResponse } from '../../../common/types/pagination.interface';

export abstract class IVinylService {
    abstract findAll(
        pagination: PaginationVinylDto
    ): Promise<IPaginationResponse<VinylDto>>;
    abstract findOne(id: string): Promise<VinylEntity>;
    abstract createVinyl(
        dto: CreateVinylDto,
        userId: string
    ): Promise<VinylDto>;
    abstract updateVinyl(
        id: string,
        dto: UpdateVinylDto,
        userId: string
    ): Promise<VinylDto>;
    abstract deleteVinyl(
        id: string,
        userId: string
    ): Promise<{ message: string }>;
    abstract searchVinyls(
        query: string,
        pagination: PaginationVinylDto
    ): Promise<IPaginationResponse<VinylDto>>;
}
