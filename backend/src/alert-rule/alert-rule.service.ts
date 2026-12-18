import { Injectable } from '@nestjs/common';
import { CreateAlertRuleDto } from './dto/create-alert-rule.dto.js';
import { UpdateAlertRuleDto } from './dto/update-alert-rule.dto.js';

@Injectable()
export class AlertRuleService {
  create(createAlertRuleDto: CreateAlertRuleDto) {
    return 'This action adds a new alertRule';
  }

  findAll() {
    return `This action returns all alertRule`;
  }

  findOne(id: number) {
    return `This action returns a #${id} alertRule`;
  }

  update(id: number, updateAlertRuleDto: UpdateAlertRuleDto) {
    return `This action updates a #${id} alertRule`;
  }

  remove(id: number) {
    return `This action removes a #${id} alertRule`;
  }
}
