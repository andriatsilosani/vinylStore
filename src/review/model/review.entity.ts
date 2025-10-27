import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
} from 'typeorm';
import { UserEntity } from '../../user/model/user.entity';
import { VinylEntity } from '../../vinyl/model/vinyl.entity';

@Entity('reviews')
export class ReviewEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'text' })
    comment!: string;

    @Column({ type: 'int', default: 0 })
    score!: number;

    @ManyToOne(() => UserEntity, (user) => user.reviews, {
        onDelete: 'CASCADE',
    })
    user!: UserEntity;

    @ManyToOne(() => VinylEntity, (vinyl) => vinyl.reviews, {
        onDelete: 'CASCADE',
    })
    vinyl!: VinylEntity;

    @CreateDateColumn()
    createdAt!: Date;
}
