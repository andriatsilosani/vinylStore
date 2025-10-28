import { ApiProperty } from '@nestjs/swagger';
import { UserEntity } from '../../user.entity';
import { UserDto } from '../user.dto';

export class AuthResponseDto {
    @ApiProperty({
        type: () => UserDto,
        description: 'Authenticated user details',
    })
    user: UserEntity;

    @ApiProperty({
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        description: 'JWT access token for authenticated requests',
    })
    token: string;

    constructor(user: UserEntity, token: string) {
        this.user = user;
        this.token = token;
    }
}
