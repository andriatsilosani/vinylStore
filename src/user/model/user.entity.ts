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
import { UserRole } from '../types/user.type';
import { PaymentEntity } from '../../payment/model/payment.entity';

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

    @Column({ type: 'enum', enum: UserRole, default: 'client' })
    role!: UserRole;

    @OneToMany(() => VinylEntity, (vinyl) => vinyl.owner, { cascade: true })
    ownedVinyls!: VinylEntity[];

    @OneToMany(() => ReviewEntity, (review) => review.user, { cascade: true })
    reviews!: ReviewEntity[];

    @OneToMany(() => VinylEntity, (vinyl) => vinyl.purchasedBy)
    purchasedVinyls!: VinylEntity[];

    @OneToMany(() => PaymentEntity, (payment) => payment.user, {
        cascade: true,
    })
    payments!: PaymentEntity[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @BeforeInsert()
    async hashPassword() {
        if (!this.password) {
            const randomPassword = crypto.randomBytes(16).toString('hex');
            this.password = await bcrypt.hash(randomPassword, 10);
            return;
        }

        if (!this.password.startsWith('$2b$')) {
            this.password = await bcrypt.hash(this.password, 10);
        }
    }
}
