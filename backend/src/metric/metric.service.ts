import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Metric } from './entities/metric.entity.js';
import { Repository } from 'typeorm';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { paginate } from '@/common/pagination/paginate.js';
import { ServerService } from '@/server/server.service.js';

@Injectable()
export class MetricService {
  @InjectRepository(Metric) private metricRepo: Repository<Metric>

  constructor(private readonly serverService: ServerService) { }

  async findAll(query: PaginationDto) {
    return paginate(this.metricRepo, query, {
      order: { timestamp: 'DESC' },
      relations: { server: true }
    })
  }

  async findByServer(serverId: number, query: PaginationDto) {
    await this.serverService.findOne(serverId);
    return paginate(this.metricRepo, query, {
      where: { serverId },
      order: { timestamp: 'DESC' },
    });
  }

  async findLatestByServer(serverId: number) {
    await this.serverService.findOne(serverId);

    const metric = await this.metricRepo.findOne({
      where: { serverId },
      order: { timestamp: 'DESC' },
    });
    if (!metric) throw new NotFoundException('No metrics for this server yet');
    return metric;
  }
}
