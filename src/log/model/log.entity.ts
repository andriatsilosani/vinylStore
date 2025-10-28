import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { ILogPayload, LogAction } from '../types/log.types';

@Entity('system_logs')
export class SystemLogEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    entity!: string;

    @Column({ type: 'varchar' })
    action!: LogAction;

    @Column({ nullable: true })
    actorUserId?: string;

    @Column({ type: 'json', nullable: true })
    payload?: ILogPayload;

    @CreateDateColumn()
    createdAt!: Date;
}
