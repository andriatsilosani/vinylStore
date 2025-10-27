import { UserEntity } from '../../user.entity';

export class AuthResponseDto {
    user: UserEntity;
    token: string;

    constructor(user: UserEntity, token: string) {
        this.user = user;
        this.token = token;
    }
}
