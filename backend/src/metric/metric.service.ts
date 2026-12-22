import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Metric } from './entities/metric.entity.js';
import { Repository } from 'typeorm';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { paginate } from '@/common/pagination/paginate.js';

@Injectable()
export class MetricService {
  @InjectRepository(Metric) private metricRepo: Repository<Metric>

  async findAll(query: PaginationDto) {
    return paginate(this.metricRepo, query, {
      order: { timestamp: 'DESC' },
      relations: { server: true }
    })
  }

  async findOne(id: number) {
    const metric = await this.metricRepo.findOne({ where: { id }, relations: { server: true } })
    if (!metric) throw new NotFoundException(`Metric not found`)
    return metric
  }

  async remove(id: number) {
    const metric = await this.findOne(id)
    return await this.metricRepo.remove(metric)
  }
}
