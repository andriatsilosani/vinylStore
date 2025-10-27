import { Test, TestingModule } from '@nestjs/testing';
import { ClientController } from '../client.controller';
import { IClientService } from '../../service/interface/client.interface';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { UpdateUserDto } from '../../../model/dto/user/updateUser.dto';
import { NotFoundException } from '@nestjs/common';

describe('ClientController', () => {
    let controller: ClientController;
    let clientService: {
        getProfile: jest.Mock;
        updateProfile: jest.Mock;
        deleteProfile: jest.Mock;
    };

    beforeEach(async () => {
        clientService = {
            getProfile: jest.fn(),
            updateProfile: jest.fn(),
            deleteProfile: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [ClientController],
            providers: [
                {
                    provide: IClientService,
                    useValue: clientService,
                },
            ],
        })
            // Mock the guard globally to bypass JWT auth
            .overrideGuard(JwtAuthGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<ClientController>(ClientController);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('getProfile', () => {
        it('should return user profile when found', async () => {
            const mockUser = { id: '1', firstName: 'John', lastName: 'Doe' };
            clientService.getProfile.mockResolvedValue(mockUser);

            const result = await controller.getProfile({ id: '1' } as any);

            expect(clientService.getProfile).toHaveBeenCalledWith('1');
            expect(result).toEqual(mockUser);
        });

        it('should throw NotFoundException when user not found', async () => {
            clientService.getProfile.mockRejectedValue(
                new NotFoundException('User not found')
            );

            await expect(
                controller.getProfile({ id: '1' } as any)
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe('updateProfile', () => {
        it('should update profile successfully', async () => {
            const dto: UpdateUserDto = { firstName: 'Jane', lastName: 'Doe' };
            const mockUpdated = { id: '1', ...dto };

            clientService.updateProfile.mockResolvedValue(mockUpdated);

            const result = await controller.updateProfile(
                { id: '1' } as any,
                dto
            );

            expect(clientService.updateProfile).toHaveBeenCalledWith('1', dto);
            expect(result).toEqual(mockUpdated);
        });

        it('should throw NotFoundException when user not found', async () => {
            clientService.updateProfile.mockRejectedValue(
                new NotFoundException('User not found')
            );
            await expect(
                controller.updateProfile({ id: '1' } as any, {} as any)
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe('deleteProfile', () => {
        it('should delete profile successfully', async () => {
            clientService.deleteProfile.mockResolvedValue({
                message: 'Profile deleted successfully',
            });

            const result = await controller.deleteProfile('1');

            expect(clientService.deleteProfile).toHaveBeenCalledWith('1');
            expect(result).toEqual({ message: 'Profile deleted successfully' });
        });

        it('should throw NotFoundException when user not found', async () => {
            clientService.deleteProfile.mockRejectedValue(
                new NotFoundException('User not found')
            );

            await expect(controller.deleteProfile('1')).rejects.toThrow(
                NotFoundException
            );
        });
    });
});
