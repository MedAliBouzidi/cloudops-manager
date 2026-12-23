import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alert } from '@/alert/entities/alert.entity.js';
import { Application } from '@/application/entities/application.entity.js';
import { Metric } from '@/metric/entities/metric.entity.js';
import { Project } from '@/project/entities/project.entity.js';
import { Server } from '@/server/entities/server.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([Project, Server, Application, Metric, Alert])],
    controllers: [DashboardController],
    providers: [DashboardService]
})
export class DashboardModule { }
