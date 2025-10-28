import { SystemLogEntity } from '../model/log.entity';

export type LogAction = 'create' | 'update' | 'delete';

export interface ILogPayload {
    params?: Record<string, string>;
    body?: Record<string, unknown>;
    result?: Record<string, unknown>;
}

export interface ILogResponse {
    items: SystemLogEntity[];
    total: number;
    page: number;
    limit: number;
}
