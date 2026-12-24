import { Module } from '@nestjs/common';
import { AlertService } from './alert.service.js';
import { AlertController } from './alert.controller.js';
import { Alert } from './entities/alert.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertRuleModule } from '@/alert-rule/alert-rule.module.js';
import { ServerModule } from '@/server/server.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Alert]), AlertRuleModule, ServerModule],
  controllers: [AlertController],
  providers: [AlertService],
  exports: [AlertService],
})
export class AlertModule { }
