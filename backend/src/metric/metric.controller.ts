import { Controller, Get, UseGuards, Query, Param, ParseIntPipe } from '@nestjs/common';
import { MetricService } from './metric.service.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';

@Controller()
@UseGuards(JwtAuthGuard)
export class MetricController {
  constructor(private readonly metricService: MetricService) { }

  @Get('metric')
  findAll(@Query() query: PaginationDto) {
    return this.metricService.findAll(query);
  }

  @Get('server/:serverId/metric')
  findByServer(
    @Param('serverId', ParseIntPipe) serverId: number,
    @Query() query: PaginationDto
  ) {
    return this.metricService.findByServer(serverId, query);
  }

  @Get('server/:serverId/metric/latest')
  findLatestByServer(@Param('serverId', ParseIntPipe) serverId: number) {
    return this.metricService.findLatestByServer(serverId);
  }
}
