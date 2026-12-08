import { IsIn, IsString } from 'class-validator';

export class RbacChangeRoleDto {
    @IsString()
    @IsIn(['USER', 'MODERATOR'])
    role: 'USER' | 'MODERATOR';
}