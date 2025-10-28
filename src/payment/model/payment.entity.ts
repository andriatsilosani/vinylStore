import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
} from 'typeorm';
import { UserEntity } from '../../user/model/user.entity';
import { VinylEntity } from '../../vinyl/model/vinyl.entity';

@Entity('payments')
export class PaymentEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    stripePaymentId!: string;

    @ManyToOne(() => UserEntity, (user) => user.payments)
    user!: UserEntity;

    @ManyToOne(() => VinylEntity, (vinyl) => vinyl.purchases)
    vinyl!: VinylEntity;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    amount!: number;

    @Column({ default: 'succeeded' })
    status!: string;

    @CreateDateColumn()
    createdAt!: Date;
}
