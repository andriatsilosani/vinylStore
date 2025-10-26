import { UserEntity } from '../user.entity';

export class UserDto {
    firstName!: string;
    lastName!: string;
    email!: string;
    avatar?: string;
    createdAt!: Date;

    constructor(user: UserEntity) {
        this.firstName = user.firstName;
        this.lastName = user.lastName;
        this.email = user.email;
        this.avatar = user.avatar;
        this.createdAt = user.createdAt;
    }
}
