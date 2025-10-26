import { UserEntity } from "../user.entity";

export class UserDto {
    firstName!: string;
    lastName!: string;
    email!: string;
    profilePicture?: string;
    createdAt!: Date;

    constructor(user: UserEntity) {
        this.firstName = user.firstName;
        this.lastName = user.lastName;
        this.email = user.email;
        this.profilePicture = user.profilePicture;
        this.createdAt = user.createdAt;
    }
}
