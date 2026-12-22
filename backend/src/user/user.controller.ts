import { Controller, Get, Body, Patch, Param, Delete, ParseIntPipe, ForbiddenException, UseGuards, Post, Query } from '@nestjs/common';
import { UserService } from './user.service.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { Roles } from '@/common/decorators/roles.decorator.js';
import { Role } from './enums/role.enum.js';
import { CurrentUser } from '@/common/decorators/current-user.decorator.js';
import { User } from './entities/user.entity.js';
import { RolesGuard } from '@/common/guards/roles.guard.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';

@Controller('user')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserController {
  constructor(private readonly userService: UserService) { }

  @Get()
  @Roles([Role.ADMIN])
  findAll(@Query() query: PaginationDto) {
    return this.userService.findAll(query);
  }

  @Get('profile')
  getProfile(@CurrentUser() user: User) {
    return this.userService.getProfile(user.id);
  }

  @Get(':id')
  @Roles([Role.ADMIN])
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  @Post(':id/team/:teamId')
  @Roles([Role.ADMIN])
  assignUserToTeam(
    @Param('id', ParseIntPipe) id: number,
    @Param('teamId', ParseIntPipe) teamId: number
  ) {
    return this.userService.assignUserToTeam(id, teamId);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() currentUser: User
  ) {
    this.assertAdminOrSelf(currentUser, id);
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() currentUser: User) {
    this.assertAdminOrSelf(currentUser, id);
    return this.userService.remove(id);
  }

  private assertAdminOrSelf(user: User, targetId: number) {
    const isAdmin = user.role === Role.ADMIN;
    const isSelf = user.id === targetId;
    if (!isAdmin && !isSelf) {
      throw new ForbiddenException('You are not allowed to perform this action on requested user.');
    }
  }
}
