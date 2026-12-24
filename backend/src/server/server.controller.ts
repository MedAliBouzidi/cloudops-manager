import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { ServerService } from './server.service.js';
import { CreateServerDto } from './dto/create-server.dto.js';
import { UpdateServerDto } from './dto/update-server.dto.js';
import { Roles } from '@/common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { RolesGuard } from '@/common/guards/roles.guard.js';
import { UserRole } from '@/common/enums/user-role.enum.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { OmitType } from '@nestjs/mapped-types';

class CreateProjectServerDto extends OmitType(CreateServerDto, ['projectId'] as const) { }

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ServerController {
  constructor(private readonly serverService: ServerService) { }

  @Post('server')
  @Roles([UserRole.ADMIN, UserRole.DEVOPS])
  create(@Body() createServerDto: CreateServerDto) {
    return this.serverService.create(createServerDto);
  }

  @Get('server')
  findAll(@Query() query: PaginationDto) {
    return this.serverService.findAll(query);
  }

  @Get('server/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.serverService.findOne(id);
  }

  @Patch('server/:id')
  @Roles([UserRole.ADMIN, UserRole.DEVOPS])
  update(@Param('id', ParseIntPipe) id: number, @Body() updateServerDto: UpdateServerDto) {
    return this.serverService.update(id, updateServerDto);
  }

  @Delete('server/:id')
  @Roles([UserRole.ADMIN, UserRole.DEVOPS])
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.serverService.remove(id);
  }

  @Get('project/:projectId/server')
  findByProject(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Query() query: PaginationDto
  ) {
    return this.serverService.findByProject(projectId, query);
  }

  @Post('project/:projectId/server')
  @Roles([UserRole.ADMIN, UserRole.DEVOPS])
  createForProject(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Body() dto: CreateProjectServerDto
  ) {
    return this.serverService.create({ ...dto, projectId });
  }
}
