import { Module } from '@nestjs/common';
import { ServerService } from './server.service.js';
import { ServerController } from './server.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Server } from './entities/server.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Server])],
  controllers: [ServerController],
  providers: [ServerService],
})
export class ServerModule { }
