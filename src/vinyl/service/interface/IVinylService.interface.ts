import { VinylEntity } from '../../model/vinyl.entity';
import { VinylDto } from '../../model/dto/vinyl.dto';
import { CreateVinylDto } from '../../model/dto/createVinyl.dto';
import { UpdateVinylDto } from '../../model/dto/updateVinyl.dto';

export abstract class IVinylService {
    abstract findAll(): Promise<VinylEntity[]>;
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
}
