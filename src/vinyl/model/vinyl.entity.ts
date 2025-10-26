import { UUID } from "crypto";
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
} from "typeorm";
import { UserEntity } from "../../user/model/user.entity";

@Entity("vinyls")
export class VinylEntity {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ length: 100 })
    title!: string;

    @Column({ length: 100 })
    authorName!: string;

    @Column({ type: "text", nullable: true })
    description?: string;

    @Column({ type: "decimal", precision: 10, scale: 2 })
    price!: number;

    @Column({ nullable: true })
    image?: string;

    @ManyToOne(() => UserEntity, (user) => user.vinyls, { onDelete: "CASCADE" })
    @JoinColumn({ name: "ownerId" })
    owner!: UserEntity;

    @Column({ type: "float", default: 0 })
    averageScore!: number;

    @CreateDateColumn()
    createdAt!: Date;
}
