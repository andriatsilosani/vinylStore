import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    BeforeInsert,
    OneToMany,
    ManyToMany,
    JoinTable,
} from 'typeorm';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { VinylEntity } from '../../vinyl/model/vinyl.entity';
import { ReviewEntity } from '../../review/model/review.entity';

@Entity('users')
export class UserEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ length: 50 })
    firstName!: string;

    @Column({ length: 50 })
    lastName!: string;

    @Column({ unique: true })
    email!: string;

    @Column({ nullable: true })
    avatar?: string;

    @Column({ nullable: true, unique: true })
    googleId?: string;

    @Column()
    password!: string;

    @Column({ type: 'enum', enum: ['client', 'admin'], default: 'client' })
    role!: 'client' | 'admin';

    @OneToMany(() => VinylEntity, (vinyl) => vinyl.owner, { cascade: true })
    vinyls!: VinylEntity[];

    @OneToMany(() => ReviewEntity, (review) => review.user, { cascade: true })
    reviews!: ReviewEntity[];

    @ManyToMany(() => VinylEntity)
    @JoinTable({
        name: 'purchased_vinyls',
        joinColumn: { name: 'userId', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'vinylId', referencedColumnName: 'id' },
    })
    purchasedVinyls!: VinylEntity[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @BeforeInsert()
    async hashPassword() {
        if (!this.password) {
            const randomPassword = crypto.randomBytes(16).toString('hex');
            this.password = await bcrypt.hash(randomPassword, 10);
        } else {
            this.password = await bcrypt.hash(this.password, 10);
        }
    }
}
