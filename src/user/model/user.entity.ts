import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    BeforeInsert,
    OneToMany,
} from "typeorm";
import bcrypt from "bcrypt";
import { VinylEntity } from "../../vinyl/model/vinyl.entity";

@Entity("users")
export class UserEntity {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ length: 50 })
    firstName!: string;

    @Column({ length: 50 })
    lastName!: string;

    @Column({ unique: true })
    email!: string;

    @Column({ nullable: true })
    profilePicture?: string;

    @Column()
    password!: string;

    @Column({ type: "enum", enum: ["client", "admin"], default: "client" })
    role!: "client" | "admin";

    @OneToMany(() => VinylEntity, (vinyl) => vinyl.owner, { cascade: true })
    vinyls!: VinylEntity[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @BeforeInsert()
    async hashPassword() {
        this.password = await bcrypt.hash(this.password, 10);
    }
}
