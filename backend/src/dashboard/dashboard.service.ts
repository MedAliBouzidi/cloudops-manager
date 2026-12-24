import { Alert } from '@/alert/entities/alert.entity.js';
import { AlertSeverity } from '@/common/enums/severity.enum.js';
import { AlertStatus } from '@/common/enums/status.enum.js';
import { Application } from '@/application/entities/application.entity.js';
import { Metric } from '@/metric/entities/metric.entity.js';
import { Project } from '@/project/entities/project.entity.js';
import { Server } from '@/server/entities/server.entity.js';
import { ServerStatus } from '@/common/enums/server-status.enum.js';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class DashboardService {
    @InjectRepository(Project) private projectRepo: Repository<Project>
    @InjectRepository(Server) private serverRepo: Repository<Server>
    @InjectRepository(Application) private applicationRepo: Repository<Application>
    @InjectRepository(Metric) private metricRepo: Repository<Metric>
    @InjectRepository(Alert) private alertRepo: Repository<Alert>


    async getDashboard() {
        const [projects, servers, statusRows, applications, latestMetrics, severityRows, recent] = await Promise.all([
            this.projectRepo.count(),
            this.serverRepo.count(),
            this.countServersByStatus(),
            this.countApplications(),
            this.findLatestMetrics(),
            this.countActiveAlertsBySeverity(),
            this.findRecentActiveAlerts(),
        ]);

        const up = latestMetrics.filter((m) => m.isUp);
        const byStatus = Object.fromEntries(statusRows.map((r) => [r.status, Number(r.count)]));
        const bySeverity: Record<AlertSeverity, number> = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
        for (const row of severityRows) bySeverity[row.severity] = Number(row.count);

        return {
            counts: { projects, servers, applications },
            servers: Object.fromEntries(
                Object.values(ServerStatus).map((s) => [s.toLowerCase(), byStatus[s] || 0]),
            ),
            usage: {
                avgCpu: this.average(up.map((m) => m.cpuUsage)),
                avgRam: this.average(up.map((m) => m.ramUsage)),
            },
            alerts: {
                active: Object.values(bySeverity).reduce((sum, n) => sum + n, 0),
                bySeverity,
                recent: recent.map(({ id, message, severity, status, createdAt, alertRule }) => ({
                    id, message, severity, status, createdAt,
                    serverName: alertRule.server.name,
                })),
            },
        }
    }

    private countServersByStatus() {
        return this.serverRepo
            .createQueryBuilder('server') // skips soft-deleted servers
            .select('server.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .groupBy('server.status')
            .getRawMany<{ status: string; count: string }>();
    }

    private countApplications() {
        return this.applicationRepo
            .createQueryBuilder('app')
            .innerJoin('app.server', 'server', 'server.deletedAt IS NULL')
            .getCount();
    }

    private findLatestMetrics() {
        return this.metricRepo
            .createQueryBuilder('metric')
            .innerJoin('metric.server', 'server', 'server.deletedAt IS NULL')
            .where(`metric.id = (
                SELECT m.id FROM metrics m
                WHERE m.serverId = metric.serverId
                ORDER BY m.timestamp DESC, m.id DESC
                LIMIT 1
            )`)
            .getMany();
    }

    private activeAlerts() {
        return this.alertRepo
            .createQueryBuilder('alert')
            .innerJoin('alert.alertRule', 'rule')
            .innerJoin('rule.server', 'server', 'server.deletedAt IS NULL')
            .where('alert.status != :resolved', { resolved: AlertStatus.RESOLVED });
    }

    private countActiveAlertsBySeverity() {
        return this.activeAlerts()
            .select('alert.severity', 'severity')
            .addSelect('COUNT(*)', 'count')
            .groupBy('alert.severity')
            .getRawMany<{ severity: AlertSeverity; count: string }>();
    }

    private findRecentActiveAlerts() {
        return this.activeAlerts()
            .addSelect(['rule.id', 'server.id', 'server.name'])
            .orderBy('alert.createdAt', 'DESC')
            .take(5)
            .getMany();
    }

    private average(values: number[]) {
        if (!values.length) return null;
        const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
        return Math.round(mean * 10) / 10;
    }
}
