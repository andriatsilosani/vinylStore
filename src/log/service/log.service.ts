import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemLogEntity } from '../model/log.entity';
import { ILogPayload, ILogResponse, LogAction } from '../types/log.types';
import { IPaginationResponse } from '../../common/types/pagination.interface';

@Injectable()
export class LogService {
    constructor(
        @InjectRepository(SystemLogEntity)
        private readonly logRepository: Repository<SystemLogEntity>
    ) {}

    async createLog(
        entity: string,
        action: LogAction,
        actorUserId?: string,
        payload?: ILogPayload
    ): Promise<void> {
        const log = this.logRepository.create({
            entity,
            action,
            actorUserId,
            payload,
        });

        await this.logRepository.save(log);
    }

    async findAll(
        page = 1,
        limit = 20
    ): Promise<IPaginationResponse<SystemLogEntity>> {
        const [items, total] = await this.logRepository.findAndCount({
            order: { createdAt: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        return { items, total, page, limit };
    }
}
