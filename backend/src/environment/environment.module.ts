import { Module } from '@nestjs/common';
import { EnvironmentService } from './environment.service.js';
import { EnvironmentController } from './environment.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Environment } from './entities/environment.entity.js';
import { ProjectModule } from '@/project/project.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Environment]), ProjectModule],
  controllers: [EnvironmentController],
  providers: [EnvironmentService],
  exports: [EnvironmentService]
})
export class EnvironmentModule { }
