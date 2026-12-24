import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAlertRuleDto } from './dto/create-alert-rule.dto.js';
import { UpdateAlertRuleDto } from './dto/update-alert-rule.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { AlertRule } from './entities/alert-rule.entity.js';
import { Repository } from 'typeorm';
import { ServerService } from '@/server/server.service.js';
import { paginate } from '@/common/pagination/paginate.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';

@Injectable()
export class AlertRuleService {
  @InjectRepository(AlertRule) private alertRuleRepo: Repository<AlertRule>
  constructor(private readonly serverService: ServerService) { }

  async create(createAlertRuleDto: CreateAlertRuleDto) {
    const server = await this.serverService.findOne(createAlertRuleDto.serverId)

    const alertRule = this.alertRuleRepo.create({
      ...createAlertRuleDto,
      server
    })

    return await this.alertRuleRepo.save(alertRule)
  }

  async findAll(query: PaginationDto) {
    return paginate(this.alertRuleRepo, query, { relations: { server: true } })
  }

  async findOne(id: number) {
    const alertRule = await this.alertRuleRepo.findOne({
      where: { id },
      relations: { server: true }
    })
    if (!alertRule) throw new NotFoundException(`Alert rule not found`)
    return alertRule
  }

  async findByServer(serverId: number, query: PaginationDto) {
    await this.serverService.findOne(serverId);
    return paginate(this.alertRuleRepo, query, {
      where: { server: { id: serverId } },
    });
  }

  async update(id: number, updateAlertRuleDto: UpdateAlertRuleDto) {
    const alertRule = await this.alertRuleRepo.preload({
      id,
      metricType: updateAlertRuleDto.metricType,
      threshold: updateAlertRuleDto.threshold,
      severity: updateAlertRuleDto.severity,
    })
    if (!alertRule) throw new NotFoundException(`Alert rule not found`)

    if (updateAlertRuleDto.serverId)
      alertRule.server = await this.serverService.findOne(updateAlertRuleDto.serverId)

    return await this.alertRuleRepo.save(alertRule);
  }

  async remove(id: number) {
    const alertRule = await this.findOne(id)
    return await this.alertRuleRepo.remove(alertRule)
  }
}
