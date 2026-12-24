import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { ApplicationService } from './application.service.js';
import { CreateApplicationDto } from './dto/create-application.dto.js';
import { UpdateApplicationDto } from './dto/update-application.dto.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { RolesGuard } from '@/common/guards/roles.guard.js';
import { Roles } from '@/common/decorators/roles.decorator.js';
import { UserRole } from '@/common/enums/user-role.enum.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { OmitType } from '@nestjs/mapped-types';

class CreateServerApplicationDto extends OmitType(CreateApplicationDto, ['serverId'] as const) { }

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ApplicationController {
  constructor(private readonly applicationService: ApplicationService) { }

  @Get('application')
  findAll(@Query() query: PaginationDto) {
    return this.applicationService.findAll(query);
  }

  @Get('application/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.applicationService.findOne(id);
  }

  @Patch('application/:id')
  @Roles([UserRole.ADMIN, UserRole.DEVOPS])
  update(@Param('id', ParseIntPipe) id: number, @Body() updateApplicationDto: UpdateApplicationDto) {
    return this.applicationService.update(id, updateApplicationDto);
  }

  @Delete('application/:id')
  @Roles([UserRole.ADMIN, UserRole.DEVOPS])
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.applicationService.remove(id);
  }

  @Get('environment/:environmentId/application')
  findByEnvironment(
    @Param('environmentId', ParseIntPipe) environmentId: number,
    @Query() query: PaginationDto
  ) {
    return this.applicationService.findByEnvironment(environmentId, query);
  }

  @Get('server/:serverId/application')
  findByServer(
    @Param('serverId', ParseIntPipe) serverId: number,
    @Query() query: PaginationDto
  ) {
    return this.applicationService.findByServer(serverId, query);
  }

  @Post('server/:serverId/application')
  @Roles([UserRole.ADMIN, UserRole.DEVOPS])
  createForServer(
    @Param('serverId', ParseIntPipe) serverId: number,
    @Body() dto: CreateServerApplicationDto
  ) {
    return this.applicationService.create({ ...dto, serverId });
  }
}
