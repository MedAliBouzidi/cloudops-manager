import { Module } from '@nestjs/common';
import { MetricService } from './metric.service.js';
import { MetricController } from './metric.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Metric } from './entities/metric.entity.js';
import { ServerModule } from '@/server/server.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Metric]), ServerModule],
  controllers: [MetricController],
  providers: [MetricService],
})
export class MetricModule { }
