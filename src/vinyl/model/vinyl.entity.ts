import { UUID } from 'crypto';
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    OneToMany,
    JoinTable,
    ManyToMany,
} from 'typeorm';
import { UserEntity } from '../../user/model/user.entity';
import { ReviewEntity } from '../../review/model/review.entity';
import { PaymentEntity } from '../../payment/model/payment.entity';

@Entity('vinyls')
export class VinylEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ length: 100 })
    title!: string;

    @Column({ length: 100 })
    authorName!: string;

    @Column({ type: 'text', nullable: true })
    description?: string;

    @Column({ default: false })
    isSold!: boolean;

    @Column({
        type: 'decimal',
        precision: 10,
        scale: 2,
        transformer: {
            to: (value: number) => value,
            from: (value: string): number => parseFloat(value),
        },
    })
    price!: number;

    @Column({ nullable: true })
    image?: string;

    @ManyToOne(() => UserEntity, (user) => user.ownedVinyls, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'ownerId' })
    owner!: UserEntity;

    @OneToMany(() => ReviewEntity, (review) => review.vinyl, { cascade: true })
    reviews!: ReviewEntity[];

    @OneToMany(() => PaymentEntity, (payment) => payment.vinyl)
    purchases!: PaymentEntity[];

    @ManyToOne(() => UserEntity, (user) => user.purchasedVinyls, {
        onDelete: 'SET NULL',
    })
    @JoinColumn({ name: 'purchasedByUserId' })
    purchasedBy?: UserEntity;

    @Column({ nullable: true })
    purchasedByUserId?: string;

    @Column({ type: 'float', default: 0 })
    averageScore!: number;

    @CreateDateColumn()
    createdAt!: Date;
}
