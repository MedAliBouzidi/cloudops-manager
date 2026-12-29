import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAlertDto } from './dto/create-alert.dto.js';
import { UpdateAlertDto } from './dto/update-alert.dto.js';
import { UpdateAlertStatusDto } from './dto/update-alert-status.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Alert } from './entities/alert.entity.js';
import { Repository } from 'typeorm';
import { AlertRuleService } from '@/alert-rule/alert-rule.service.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { paginate } from '@/common/pagination/paginate.js';
import { ServerService } from '@/server/server.service.js';

@Injectable()
export class AlertService {
  @InjectRepository(Alert) private alertRepo: Repository<Alert>

  constructor(
    private readonly alertsRuleService: AlertRuleService,
    private readonly serverService: ServerService,
  ) { }

  // used only by scheduled tasks
  async create(createAlertDto: CreateAlertDto) {
    const alertRule = await this.alertsRuleService.findOne(createAlertDto.alertRuleId);
    return await this.alertRepo.save({ ...createAlertDto, alertRule });
  }

  async findAll(query: PaginationDto) {
    return paginate(this.alertRepo, query, {
      order: { createdAt: 'DESC' },
      relations: { alertRule: { server: true } },
    });
  }

  async findOne(id: number) {
    const alert = await this.alertRepo.findOne({
      where: { id },
      relations: { alertRule: true }
    });
    if (!alert) throw new NotFoundException(`Alert not found`);
    return alert;
  }

  async findByAlertRule(alertRuleId: number, query: PaginationDto) {
    await this.alertsRuleService.findOne(alertRuleId);
    return paginate(this.alertRepo, query, {
      where: { alertRule: { id: alertRuleId } },
      order: { createdAt: 'DESC' },
    });
  }

  async findByServer(serverId: number, query: PaginationDto) {
    await this.serverService.findOne(serverId);
    return paginate(this.alertRepo, query, {
      where: { alertRule: { server: { id: serverId } } },
      order: { createdAt: 'DESC' },
      relations: { alertRule: true },
    });
  }

  async update(id: number, updateAlertDto: UpdateAlertDto) {
    const alert = await this.alertRepo.preload({ id, ...updateAlertDto });
    if (!alert) throw new NotFoundException(`Alert not found`);

    if (updateAlertDto.alertRuleId) {
      alert.alertRule = await this.alertsRuleService.findOne(updateAlertDto.alertRuleId);
    }

    return await this.alertRepo.save(alert);
  }

  async updateStatus(id: number, updateAlertStatusDto: UpdateAlertStatusDto) {
    const alert = await this.alertRepo.preload({ id, ...updateAlertStatusDto })
    if (!alert) throw new NotFoundException(`Alert not found`)
    return await this.alertRepo.save(alert)
  }

  async remove(id: number) {
    const alert = await this.findOne(id)
    return await this.alertRepo.softRemove(alert)
  }
}
