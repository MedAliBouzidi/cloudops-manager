import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { AlertRuleService } from './alert-rule.service.js';
import { CreateAlertRuleDto } from './dto/create-alert-rule.dto.js';
import { UpdateAlertRuleDto } from './dto/update-alert-rule.dto.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { RolesGuard } from '@/common/guards/roles.guard.js';
import { Roles } from '@/common/decorators/roles.decorator.js';
import { Role } from '@/user/enums/role.enum.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';

@Controller('alert-rule')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles([Role.ADMIN, Role.DEVOPS])
export class AlertRuleController {
  constructor(private readonly alertRuleService: AlertRuleService) { }

  @Post()
  create(@Body() createAlertRuleDto: CreateAlertRuleDto) {
    return this.alertRuleService.create(createAlertRuleDto)
  }

  @Get()
  findAll(@Query() query: PaginationDto) {
    return this.alertRuleService.findAll(query)
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.alertRuleService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAlertRuleDto: UpdateAlertRuleDto
  ) {
    return this.alertRuleService.update(id, updateAlertRuleDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.alertRuleService.remove(id);
  }
}
