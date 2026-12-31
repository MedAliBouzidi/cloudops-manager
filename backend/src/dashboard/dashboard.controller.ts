import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { DashboardService } from './dashboard.service.js';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardQueryDto } from './dto/dashboard-query.dto.js';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get()
    async getDashboard(@Query() query: DashboardQueryDto) {
        return await this.dashboardService.getDashboard(query);
    }
}
