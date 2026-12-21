import { Module } from '@nestjs/common';
import { ApplicationService } from './application.service.js';
import { ApplicationController } from './application.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Application } from './entities/application.entity.js';
import { EnvironmentModule } from '@/environment/environment.module.js';
import { ServerModule } from '@/server/server.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Application]),
    EnvironmentModule,
    ServerModule,
  ],
  controllers: [ApplicationController],
  providers: [ApplicationService],
})
export class ApplicationModule { }
