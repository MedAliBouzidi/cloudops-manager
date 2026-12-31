import { Controller, Get, Body, Patch, Param, Delete, ParseIntPipe, ForbiddenException, UseGuards, Post, Query } from '@nestjs/common';
import { UserService } from './user.service.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { Roles } from '@/common/decorators/roles.decorator.js';
import { UserRole } from '@/common/enums/user-role.enum.js';
import { CurrentUser } from '@/common/decorators/current-user.decorator.js';
import { User } from './entities/user.entity.js';
import { RolesGuard } from '@/common/guards/roles.guard.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserController {
  constructor(private readonly userService: UserService) { }

  @Post('user')
  @Roles([UserRole.ADMIN])
  async create(@Body() createUserDto: CreateUserDto) {
    let data = await this.userService.create(createUserDto);
    return { message: "User created successfully", result: data };
  }

  @Get('user')
  @Roles([UserRole.ADMIN])
  findAll(@Query() query: PaginationDto) {
    return this.userService.findAll(query);
  }

  @Get('user/profile')
  getProfile(@CurrentUser() user: User) {
    return this.userService.getProfile(user.id);
  }

  @Get('user/:id')
  @Roles([UserRole.ADMIN])
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  @Patch('user/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() currentUser: User
  ) {
    this.assertAdminOrSelf(currentUser, id);
    return this.userService.update(id, updateUserDto);
  }

  @Patch('user/:id/role')
  @Roles([UserRole.ADMIN])
  updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() { role }: UpdateRoleDto,
    @CurrentUser() currentUser: User
  ) {
    // an admin cannot demote themself, so there is always one admin left
    if (currentUser.id === id) throw new ForbiddenException('You cannot change your own role.');
    return this.userService.updateRole(id, role);
  }

  @Delete('user/:id')
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() currentUser: User) {
    this.assertAdminOrSelf(currentUser, id);
    return this.userService.remove(id);
  }

  @Post('team/:teamId/user/:userId')
  @Roles([UserRole.ADMIN])
  assignUserToTeam(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('teamId', ParseIntPipe) teamId: number
  ) {
    return this.userService.assignUserToTeam(userId, teamId);
  }

  @Delete('team/:teamId/user/:userId')
  @Roles([UserRole.ADMIN])
  removeUserFromTeam(
    @Param('teamId', ParseIntPipe) teamId: number,
    @Param('userId', ParseIntPipe) userId: number
  ) {
    return this.userService.removeUserFromTeam(userId, teamId);
  }

  @Get('team/:teamId/user')
  @Roles([UserRole.ADMIN])
  findByTeam(
    @Param('teamId', ParseIntPipe) teamId: number,
    @Query() query: PaginationDto
  ) {
    return this.userService.findByTeam(teamId, query);
  }

  @Get('user/:userId/team')
  findTeams(
    @Param('userId', ParseIntPipe) userId: number,
    @CurrentUser() currentUser: User
  ) {
    this.assertAdminOrSelf(currentUser, userId);
    return this.userService.findTeams(userId);
  }

  private assertAdminOrSelf(user: User, targetId: number) {
    const isAdmin = user.role === UserRole.ADMIN;
    const isSelf = user.id === targetId;
    if (!isAdmin && !isSelf) {
      throw new ForbiddenException('You are not allowed to perform this action on requested user.');
    }
  }
}
