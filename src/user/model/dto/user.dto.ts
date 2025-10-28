import { ApiProperty } from '@nestjs/swagger';
import { UserEntity } from '../user.entity';

export class UserDto {
    @ApiProperty({ example: 'John', description: 'firstname' })
    firstName!: string;

    @ApiProperty({ example: 'Doe', description: 'lastname' })
    lastName!: string;

    @ApiProperty({
        example: 'JohnDoe@example.com',
        description: 'Email address',
    })
    email!: string;

    @ApiProperty({
        example: 'https://example.com/avatar.jpg',
        description: 'Profile image URL',
        required: false,
        nullable: true,
    })
    avatar?: string;

    @ApiProperty({
        example: '2025-10-28T07:52:00.000Z',
        description: 'Date and time when the user account was created',
    })
    createdAt!: Date;

    constructor(user: UserEntity) {
        this.firstName = user.firstName;
        this.lastName = user.lastName;
        this.email = user.email;
        this.avatar = user.avatar;
        this.createdAt = user.createdAt;
    }
}
