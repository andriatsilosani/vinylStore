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

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    price!: number;

    @Column({ nullable: true })
    image?: string;

    @ManyToOne(() => UserEntity, (user) => user.vinyls, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'ownerId' })
    owner!: UserEntity;

    @OneToMany(() => ReviewEntity, (review) => review.vinyl, { cascade: true })
    reviews!: ReviewEntity[];

    @ManyToMany(() => UserEntity)
    @JoinTable({
        name: 'purchased_vinyls',
        joinColumn: { name: 'vinylId', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'userId', referencedColumnName: 'id' },
    })
    purchasedBy!: UserEntity[];

    @Column({ type: 'float', default: 0 })
    averageScore!: number;

    @CreateDateColumn()
    createdAt!: Date;
}
