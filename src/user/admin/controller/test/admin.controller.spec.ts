import { Test, TestingModule } from '@nestjs/testing';
import { AdminController } from '../admin.controller';
import { IAdminService } from '../../service/interface/admin.interface';
import { CreateVinylDto } from '../../../../vinyl/model/dto/createVinyl.dto';
import { UpdateVinylDto } from '../../../../vinyl/model/dto/updateVinyl.dto';
import { BadRequestException, ExecutionContext } from '@nestjs/common';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../common/guards/roles.guard';

class MockJwtAuthGuard {
    canActivate(context: ExecutionContext) {
        return true;
    }
}

class MockRolesGuard {
    canActivate(context: ExecutionContext) {
        return true;
    }
}

describe('AdminController', () => {
    let controller: AdminController;
    let service: IAdminService;

    const mockVinyl = {
        id: 'v1',
        title: 'Abbey Road',
        authorName: 'The Beatles',
        price: 29.99,
        description: 'Classic vinyl',
        image: 'cover.jpg',
    };

    const mockUser = {
        id: 'u1',
        firstName: 'Andria',
        lastName: 'Tsilosani',
        email: 'andria@example.com',
    };

    const mockAdminService = {
        createVinyl: jest.fn().mockResolvedValue(mockVinyl),
        updateVinyl: jest
            .fn()
            .mockResolvedValue({ ...mockVinyl, title: 'Updated Title' }),
        deleteVinyl: jest
            .fn()
            .mockResolvedValue({ message: 'Vinyl Removed Successfully' }),
        getAllUsers: jest.fn().mockResolvedValue([mockUser]),
        deleteUser: jest
            .fn()
            .mockResolvedValue({ message: 'Profile deleted successfully' }),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AdminController],
            providers: [{ provide: IAdminService, useValue: mockAdminService }],
        })
            .overrideGuard(JwtAuthGuard)
            .useClass(MockJwtAuthGuard)
            .overrideGuard(RolesGuard)
            .useClass(MockRolesGuard)
            .compile();

        controller = module.get<AdminController>(AdminController);
        service = module.get<IAdminService>(IAdminService);
    });

    afterEach(() => jest.clearAllMocks());

    it('should create a vinyl', async () => {
        const dto: CreateVinylDto = {
            title: 'Abbey Road',
            authorName: 'The Beatles',
            price: 29.99,
        };

        const result = await controller.createVinyl(dto, '');
        expect(result).toEqual(mockVinyl);
        expect(service.createVinyl).toHaveBeenCalledWith(dto, '');
    });

    it('should update a vinyl when valid data provided', async () => {
        const id = 'v1';
        const dto: UpdateVinylDto = { title: 'Updated Title' };

        const result = await controller.updateVinyl(id, dto, 'test-admin-id');

        expect(result.title).toBe('Updated Title');
        expect(service.updateVinyl).toHaveBeenCalledWith(
            id,
            dto,
            'test-admin-id'
        );
    });

    it('should throw BadRequestException when updating with no fields', async () => {
        const id = 'v1';
        const dto: UpdateVinylDto = {};

        mockAdminService.updateVinyl.mockRejectedValueOnce(
            new BadRequestException('No fields provided for update')
        );

        await expect(
            controller.updateVinyl(id, dto, 'test-admin-id')
        ).rejects.toThrow(BadRequestException);
    });

    it('should delete a vinyl', async () => {
        const id = 'v1';

        const result = await controller.deleteVinyl(id, 'test-admin-id');
        expect(result).toEqual({ message: 'Vinyl Removed Successfully' });
        expect(service.deleteVinyl).toHaveBeenCalledWith(id, 'test-admin-id');
    });

    it('should get all users', async () => {
        const result = await controller.getAllUsers();
        expect(result).toEqual([mockUser]);
        expect(service.getAllUsers).toHaveBeenCalledTimes(1);
    });

    it('should delete a user', async () => {
        const id = 'u1';

        const result = await controller.deleteUser(id, 'test-admin-id');
        expect(result).toEqual({ message: 'Profile deleted successfully' });
        expect(service.deleteUser).toHaveBeenCalledWith(id, 'test-admin-id');
    });
});
