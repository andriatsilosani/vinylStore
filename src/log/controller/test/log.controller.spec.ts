import { Test, TestingModule } from '@nestjs/testing';
import { LogController } from '../log.controller';
import { ILogService } from '../../service/interface/log.interface';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../../user/types/user.type';

describe('LogController', () => {
    let controller: LogController;
    let logService: ILogService;

    const mockLogService = {
        findAll: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [LogController],
            providers: [
                {
                    provide: ILogService,
                    useValue: mockLogService,
                },
                Reflector, // Needed for RolesGuard
            ],
        })
            .overrideGuard(JwtAuthGuard)
            .useValue({ canActivate: jest.fn(() => true) })
            .overrideGuard(RolesGuard)
            .useValue({ canActivate: jest.fn(() => true) })
            .compile();

        controller = module.get<LogController>(LogController);
        logService = module.get<ILogService>(ILogService);
    });

    afterEach(() => jest.clearAllMocks());

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    it('should call logService.findAll() and return logs', async () => {
        const mockLogs = {
            items: [{ id: '1', entity: 'Vinyl', action: 'create' }],
            total: 1,
            page: 1,
            limit: 20,
        };
        mockLogService.findAll.mockResolvedValue(mockLogs);

        const result = await controller.getAllLogs();

        expect(mockLogService.findAll).toHaveBeenCalledTimes(1);
        expect(result).toEqual(mockLogs);
    });

    it('should have @Roles(UserRole.ADMIN) metadata', () => {
        const rolesMetadata = Reflect.getMetadata('roles', LogController);
        expect(rolesMetadata).toContain(UserRole.ADMIN);
    });
});
