import { Module } from '@nestjs/common';
import { ServerService } from './server.service.js';
import { ServerController } from './server.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Server } from './entities/server.entity.js';
import { ProjectModule } from '@/project/project.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Server]), ProjectModule],
  controllers: [ServerController],
  providers: [ServerService],
  exports: [ServerService]
})
export class ServerModule { }
