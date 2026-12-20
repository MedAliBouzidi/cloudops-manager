import { Roles } from '@/common/decorators/roles.decorator.js';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) { }

  canActivate(context: ExecutionContext): boolean {
    const allowedRoles = this.reflector.getAllAndOverride(Roles, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!allowedRoles) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    return allowedRoles.includes(user.role);
  }
}
