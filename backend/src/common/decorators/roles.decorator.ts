import { UserRole } from '@/common/enums/user-role.enum.js';
import { Reflector } from '@nestjs/core';

export const Roles = Reflector.createDecorator<UserRole[]>();
