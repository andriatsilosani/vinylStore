import { LogAction, ILogPayload } from '../../types/log.types';
import { ILogResponse } from '../../types/log.types';

export abstract class ILogService {
    abstract createLog(
        entity: string,
        action: LogAction,
        actorUserId?: string,
        payload?: ILogPayload
    ): Promise<void>;

    abstract findAll(): Promise<ILogResponse>;
}
