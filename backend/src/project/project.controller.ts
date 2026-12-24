import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, UseGuards, Query } from '@nestjs/common';
import { ProjectService } from './project.service.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { Roles } from '@/common/decorators/roles.decorator.js';
import { UserRole } from '@/common/enums/user-role.enum.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { RolesGuard } from '@/common/guards/roles.guard.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { OmitType } from '@nestjs/mapped-types';

class CreateTeamProjectDto extends OmitType(CreateProjectDto, ['teamId'] as const) { }

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectController {
  constructor(private readonly projectService: ProjectService) { }

  @Get('project')
  findAll(@Query() query: PaginationDto) {
    return this.projectService.findAll(query);
  }

  @Get('project/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.projectService.findOne(id);
  }

  @Patch('project/:id')
  @Roles([UserRole.ADMIN])
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProjectDto: UpdateProjectDto
  ) {
    return this.projectService.update(id, updateProjectDto);
  }

  @Delete('project/:id')
  @Roles([UserRole.ADMIN])
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.projectService.remove(id);
  }

  @Get('team/:teamId/project')
  findByTeam(
    @Param('teamId', ParseIntPipe) teamId: number,
    @Query() query: PaginationDto
  ) {
    return this.projectService.findByTeam(teamId, query);
  }

  @Post('team/:teamId/project')
  @Roles([UserRole.ADMIN])
  createForTeam(
    @Param('teamId', ParseIntPipe) teamId: number,
    @Body() dto: CreateTeamProjectDto
  ) {
    return this.projectService.create({ ...dto, teamId });
  }
}
