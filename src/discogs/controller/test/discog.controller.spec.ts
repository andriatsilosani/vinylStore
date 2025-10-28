import { Test, TestingModule } from '@nestjs/testing';
import { VinylDiscogsController } from '../discogs.controller';
import { IDiscogsService } from '../../service/interface/discogs.interface';
import { VinylService } from '../../../vinyl/service/vinyl.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { UserEntity } from '../../../user/model/user.entity';

describe('VinylDiscogsController', () => {
    let controller: VinylDiscogsController;
    let mockDiscogsService: any;
    let mockVinylService: any;

    beforeEach(async () => {
        mockDiscogsService = {
            searchVinyls: jest.fn(),
            getVinylDetails: jest.fn(),
        };

        mockVinylService = {
            createVinyl: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [VinylDiscogsController],
            providers: [
                {
                    provide: IDiscogsService,
                    useValue: mockDiscogsService,
                },
                {
                    provide: VinylService,
                    useValue: mockVinylService,
                },
            ],
        })
            .overrideGuard(JwtAuthGuard)
            .useValue({ canActivate: jest.fn().mockReturnValue(true) })
            .overrideGuard(RolesGuard)
            .useValue({ canActivate: jest.fn().mockReturnValue(true) })
            .compile();

        controller = module.get<VinylDiscogsController>(VinylDiscogsController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('search', () => {
        it('should call discogsService.searchVinyls with query', async () => {
            const mockResults = [{ title: 'Wish You Were Here' }];
            mockDiscogsService.searchVinyls.mockResolvedValue(mockResults);

            const result = await controller.search('Pink Floyd');

            expect(mockDiscogsService.searchVinyls).toHaveBeenCalledWith(
                'Pink Floyd'
            );
            expect(result).toEqual(mockResults);
        });
    });

    describe('addFromDiscogs', () => {
        it('should fetch vinyl details and call vinylService.createVinyl', async () => {
            const mockDetails = {
                title: 'Dark Side of the Moon',
                price: 25.99,
            };
            const mockUser = { id: 'user123' } as UserEntity;
            const mockVinyl = { id: 'vinyl1', title: mockDetails.title };

            mockDiscogsService.getVinylDetails.mockResolvedValue(mockDetails);
            mockVinylService.createVinyl.mockResolvedValue(mockVinyl);

            const result = await controller.addFromDiscogs(249504, mockUser);

            expect(mockDiscogsService.getVinylDetails).toHaveBeenCalledWith(
                249504
            );
            expect(mockVinylService.createVinyl).toHaveBeenCalledWith(
                mockDetails,
                'user123'
            );
            expect(result).toEqual(mockVinyl);
        });
    });
});
