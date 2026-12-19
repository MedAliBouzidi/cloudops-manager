import { Role } from '@/user/enums/role.enum.js';
import { Reflector } from '@nestjs/core';

export const Roles = Reflector.createDecorator<Role[]>();
