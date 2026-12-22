import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, UseGuards, Query } from '@nestjs/common';
import { EnvironmentService } from './environment.service.js';
import { CreateEnvironmentDto } from './dto/create-environment.dto.js';
import { UpdateEnvironmentDto } from './dto/update-environment.dto.js';
import { Roles } from '@/common/decorators/roles.decorator.js';
import { Role } from '@/user/enums/role.enum.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { RolesGuard } from '@/common/guards/roles.guard.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';

@Controller('environment')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles([Role.ADMIN])
export class EnvironmentController {
  constructor(private readonly environmentService: EnvironmentService) { }

  @Post()
  create(@Body() createEnvironmentDto: CreateEnvironmentDto) {
    return this.environmentService.create(createEnvironmentDto);
  }

  @Get()
  findAll(@Query() query: PaginationDto) {
    return this.environmentService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.environmentService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEnvironmentDto: UpdateEnvironmentDto) {
    return this.environmentService.update(id, updateEnvironmentDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.environmentService.remove(id);
  }
}
