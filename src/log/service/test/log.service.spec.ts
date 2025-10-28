import { Test, TestingModule } from '@nestjs/testing';
import { LogService } from '../log.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemLogEntity } from '../../model/log.entity';

describe('LogService', () => {
    let service: LogService;
    let repo: Repository<SystemLogEntity>;

    const mockRepo = {
        create: jest.fn(),
        save: jest.fn(),
        findAndCount: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                LogService,
                {
                    provide: getRepositoryToken(SystemLogEntity),
                    useValue: mockRepo,
                },
            ],
        }).compile();

        service = module.get<LogService>(LogService);
        repo = module.get<Repository<SystemLogEntity>>(
            getRepositoryToken(SystemLogEntity)
        );
    });

    afterEach(() => jest.clearAllMocks());

    describe('createLog', () => {
        it('should create and save a log entry', async () => {
            const log = { id: '1', entity: 'Vinyl', action: 'create' };
            mockRepo.create.mockReturnValue(log);
            mockRepo.save.mockResolvedValue(log);

            await service.createLog('Vinyl', 'create', 'user123', {
                body: { title: 'Test Vinyl' },
            });

            expect(mockRepo.create).toHaveBeenCalledWith({
                entity: 'Vinyl',
                action: 'create',
                actorUserId: 'user123',
                payload: { body: { title: 'Test Vinyl' } },
            });
            expect(mockRepo.save).toHaveBeenCalledWith(log);
        });
    });

    describe('findAll', () => {
        it('should return paginated logs', async () => {
            const logs = [{ id: '1' }, { id: '2' }];
            mockRepo.findAndCount.mockResolvedValue([logs, 2]);

            const result = await service.findAll(1, 2);

            expect(mockRepo.findAndCount).toHaveBeenCalledWith({
                order: { createdAt: 'DESC' },
                skip: 0,
                take: 2,
            });
            expect(result).toEqual({
                items: logs,
                total: 2,
                page: 1,
                limit: 2,
            });
        });
    });
});
