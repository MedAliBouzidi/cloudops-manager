import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AlertRuleService } from './alert-rule.service.js';
import { CreateAlertRuleDto } from './dto/create-alert-rule.dto.js';
import { UpdateAlertRuleDto } from './dto/update-alert-rule.dto.js';

@Controller('alert-rule')
export class AlertRuleController {
  constructor(private readonly alertRuleService: AlertRuleService) {}

  @Post()
  create(@Body() createAlertRuleDto: CreateAlertRuleDto) {
    return this.alertRuleService.create(createAlertRuleDto);
  }

  @Get()
  findAll() {
    return this.alertRuleService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.alertRuleService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAlertRuleDto: UpdateAlertRuleDto) {
    return this.alertRuleService.update(+id, updateAlertRuleDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.alertRuleService.remove(+id);
  }
}
