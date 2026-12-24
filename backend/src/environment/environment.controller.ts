import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, UseGuards, Query } from '@nestjs/common';
import { EnvironmentService } from './environment.service.js';
import { CreateEnvironmentDto } from './dto/create-environment.dto.js';
import { UpdateEnvironmentDto } from './dto/update-environment.dto.js';
import { Roles } from '@/common/decorators/roles.decorator.js';
import { UserRole } from '@/common/enums/user-role.enum.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { RolesGuard } from '@/common/guards/roles.guard.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { OmitType } from '@nestjs/mapped-types';

class CreateProjectEnvironmentDto extends OmitType(CreateEnvironmentDto, ['projectId'] as const) { }

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles([UserRole.ADMIN])
export class EnvironmentController {
  constructor(private readonly environmentService: EnvironmentService) { }

  @Get('environment')
  findAll(@Query() query: PaginationDto) {
    return this.environmentService.findAll(query);
  }

  @Get('environment/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.environmentService.findOne(id);
  }

  @Patch('environment/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEnvironmentDto: UpdateEnvironmentDto) {
    return this.environmentService.update(id, updateEnvironmentDto);
  }

  @Delete('environment/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.environmentService.remove(id);
  }

  @Get('project/:projectId/environment')
  findByProject(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Query() query: PaginationDto
  ) {
    return this.environmentService.findByProject(projectId, query);
  }

  @Post('project/:projectId/environment')
  createForProject(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Body() dto: CreateProjectEnvironmentDto
  ) {
    return this.environmentService.create({ ...dto, projectId });
  }
}
