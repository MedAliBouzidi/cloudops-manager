import { Controller, Get, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { MetricService } from './metric.service.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { RolesGuard } from '@/common/guards/roles.guard.js';
import { Roles } from '@/common/decorators/roles.decorator.js';
import { Role } from '@/user/enums/role.enum.js';

@Controller('metric')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MetricController {
  constructor(private readonly metricService: MetricService) { }

  @Get()
  findAll() {
    return this.metricService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.metricService.findOne(id);
  }

  @Delete(':id')
  @Roles([Role.ADMIN])
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.metricService.remove(id);
  }
}
