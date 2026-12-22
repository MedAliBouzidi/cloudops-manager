import { Module } from '@nestjs/common';
import { AlertRuleService } from './alert-rule.service.js';
import { AlertRuleController } from './alert-rule.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertRule } from './entities/alert-rule.entity.js';
import { ServerModule } from '@/server/server.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([AlertRule]), ServerModule],
  controllers: [AlertRuleController],
  providers: [AlertRuleService],
  exports: [AlertRuleService]
})
export class AlertRuleModule { }
