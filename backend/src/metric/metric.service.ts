import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Metric } from './entities/metric.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class MetricService {
  @InjectRepository(Metric) private metricRepo: Repository<Metric>

  async findAll() {
    return await this.metricRepo.find({ relations: { server: true } })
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
