import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard.js';
import { DashboardService } from './dashboard.service.js';
import { Controller, Get, MessageEvent, Sse, UseGuards } from '@nestjs/common';
import { exhaustMap, map, Observable, timer } from 'rxjs';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) { }

    @Get()
    async getDashboard() {
        return await this.dashboardService.getDashboard();
    }

    @Sse('stream')
    stream(): Observable<MessageEvent> {
        return timer(0, 5000).pipe( // now, then every 5s
            exhaustMap(() => this.dashboardService.getDashboard()),
            map((data) => ({ data })),
        );
    }
}
