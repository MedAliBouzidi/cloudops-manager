import { Controller, Get, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { AlertService } from './alert.service.js';
import { UpdateAlertDto } from './dto/update-alert.dto.js';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { RolesGuard } from '@/common/guards/roles.guard.js';
import { Roles } from '@/common/decorators/roles.decorator.js';
import { UserRole } from '@/common/enums/user-role.enum.js';
import { UpdateAlertStatusDto } from './dto/update-alert-status.dto.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class AlertController {
  constructor(private readonly alertService: AlertService) { }

  @Get('alert')
  findAll(@Query() query: PaginationDto) {
    return this.alertService.findAll(query);
  }

  @Get('alert/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.alertService.findOne(id);
  }

  @Patch('alert/:id')
  @Roles([UserRole.ADMIN])
  update(@Param('id', ParseIntPipe) id: number, @Body() updateAlertDto: UpdateAlertDto) {
    return this.alertService.update(id, updateAlertDto);
  }

  @Patch('alert/:id/status')
  @Roles([UserRole.ADMIN, UserRole.DEVOPS])
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() updateAlertDto: UpdateAlertStatusDto) {
    return this.alertService.updateStatus(id, updateAlertDto);
  }

  @Delete('alert/:id')
  @Roles([UserRole.ADMIN])
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.alertService.remove(id);
  }

  @Get('alert-rule/:alertRuleId/alert')
  @Roles([UserRole.ADMIN, UserRole.DEVOPS])
  findByAlertRule(
    @Param('alertRuleId', ParseIntPipe) alertRuleId: number,
    @Query() query: PaginationDto
  ) {
    return this.alertService.findByAlertRule(alertRuleId, query);
  }

  @Get('server/:serverId/alert')
  findByServer(
    @Param('serverId', ParseIntPipe) serverId: number,
    @Query() query: PaginationDto
  ) {
    return this.alertService.findByServer(serverId, query);
  }
}
