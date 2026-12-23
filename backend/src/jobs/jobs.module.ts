import { AlertRule } from '@/alert-rule/entities/alert-rule.entity.js';
import { AlertModule } from '@/alert/alert.module.js';
import { Alert } from '@/alert/entities/alert.entity.js';
import { Metric } from '@/metric/entities/metric.entity.js';
import { Server } from '@/server/entities/server.entity.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MetricGeneratorJob } from './metric-generator.job.js';

@Module({
    imports: [TypeOrmModule.forFeature([Metric, Server, AlertRule, Alert]), AlertModule],
    providers: [MetricGeneratorJob],
})
export class JobsModule { }
