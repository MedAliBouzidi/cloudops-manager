import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { AlertRuleService } from './alert-rule.service.js';
import { CreateAlertRuleDto } from './dto/create-alert-rule.dto.js';
import { UpdateAlertRuleDto } from './dto/update-alert-rule.dto.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { RolesGuard } from '@/common/guards/roles.guard.js';
import { Roles } from '@/common/decorators/roles.decorator.js';
import { UserRole } from '@/common/enums/user-role.enum.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { OmitType } from '@nestjs/mapped-types';

class CreateServerAlertRuleDto extends OmitType(CreateAlertRuleDto, ['serverId'] as const) { }

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles([UserRole.ADMIN, UserRole.DEVOPS])
export class AlertRuleController {
  constructor(private readonly alertRuleService: AlertRuleService) { }

  @Get('alert-rule')
  findAll(@Query() query: PaginationDto) {
    return this.alertRuleService.findAll(query)
  }

  @Get('alert-rule/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.alertRuleService.findOne(id);
  }

  @Patch('alert-rule/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAlertRuleDto: UpdateAlertRuleDto
  ) {
    return this.alertRuleService.update(id, updateAlertRuleDto);
  }

  @Delete('alert-rule/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.alertRuleService.remove(id);
  }

  @Get('server/:serverId/alert-rule')
  findByServer(
    @Param('serverId', ParseIntPipe) serverId: number,
    @Query() query: PaginationDto
  ) {
    return this.alertRuleService.findByServer(serverId, query);
  }

  @Post('server/:serverId/alert-rule')
  createForServer(
    @Param('serverId', ParseIntPipe) serverId: number,
    @Body() dto: CreateServerAlertRuleDto
  ) {
    return this.alertRuleService.create({ ...dto, serverId });
  }
}
