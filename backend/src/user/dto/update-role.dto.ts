import { UserRole } from '@/common/enums/user-role.enum.js';
import { IsEnum } from 'class-validator';

export class UpdateRoleDto {
    @IsEnum(UserRole)
    role: UserRole
}