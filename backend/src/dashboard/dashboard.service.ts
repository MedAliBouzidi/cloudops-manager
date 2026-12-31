import { Alert } from '@/alert/entities/alert.entity.js';
import { Application } from '@/application/entities/application.entity.js';
import { ServerStatus } from '@/common/enums/server-status.enum.js';
import { AlertSeverity } from '@/common/enums/severity.enum.js';
import { AlertStatus } from '@/common/enums/status.enum.js';
import { Metric } from '@/metric/entities/metric.entity.js';
import { Project } from '@/project/entities/project.entity.js';
import { Server } from '@/server/entities/server.entity.js';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Not, Repository } from 'typeorm';
import { DashboardQueryDto } from './dto/dashboard-query.dto.js';

@Injectable()
export class DashboardService {
    @InjectRepository(Project) private projectRepo: Repository<Project>
    @InjectRepository(Server) private serverRepo: Repository<Server>
    @InjectRepository(Application) private applicationRepo: Repository<Application>
    @InjectRepository(Metric) private metricRepo: Repository<Metric>
    @InjectRepository(Alert) private alertRepo: Repository<Alert>

    async getDashboard(query: DashboardQueryDto = {}) {
        const { projectId, environment, hours } = query;
        const servers = await this.findServers(query);
        const ids = servers.map((s) => s.id);

        const [projects, applications, latestMetrics, activeAlerts] = await Promise.all([
            projectId || environment
                ? new Set(servers.flatMap((s) => (s.project ? [s.project.id] : []))).size
                : this.projectRepo.count(),
            this.applicationRepo.count({
                where: {
                    server: { id: In(ids) },
                    ...(environment && { environment: { type: environment } }),
                },
            }),
            this.findLatestMetrics(ids),
            this.alertRepo.find({
                where: { status: Not(AlertStatus.RESOLVED), alertRule: { server: { id: In(ids) } } },
                relations: { alertRule: { server: true } },
                order: { createdAt: 'DESC' },
            }),
        ]);

        const metrics = new Map(latestMetrics.map((m) => [m.serverId, m]));
        const up = servers.flatMap((s) => {
            const metric = metrics.get(s.id);
            return metric?.isUp ? [metric] : [];
        });

        const bySeverity: Record<AlertSeverity, number> = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
        for (const alert of activeAlerts) bySeverity[alert.severity]++;

        // the time range only limits the recent list: an old alert that is still active stays counted
        const since = hours ? Date.now() - hours * 3_600_000 : 0;

        return {
            counts: { projects, servers: servers.length, applications },
            servers: Object.fromEntries(
                Object.values(ServerStatus).map((s) => [s.toLowerCase(), servers.filter((x) => x.status === s).length]),
            ),
            usage: {
                avgCpu: this.average(up.map((m) => m.cpuUsage)),
                avgRam: this.average(up.map((m) => m.ramUsage)),
            },
            fleet: servers.map(({ id, name, status }) => ({
                id, name, status,
                cpu: metrics.get(id)?.cpuUsage ?? null,
                ram: metrics.get(id)?.ramUsage ?? null,
            })),
            alerts: {
                active: activeAlerts.length,
                bySeverity,
                recent: activeAlerts
                    .filter((a) => a.createdAt.getTime() >= since)
                    .slice(0, 5)
                    .map(({ id, message, severity, status, createdAt, alertRule }) => ({
                        id, message, severity, status, createdAt,
                        serverName: alertRule.server.name,
                    })),
            },
        }
    }

    private async findServers({ projectId, environment }: DashboardQueryDto) {
        const servers = await this.serverRepo.find({
            where: projectId ? { project: { id: projectId } } : {},
            relations: { project: true },
            order: { name: 'ASC' },
        });
        if (!environment) return servers;

        // a server belongs to an environment when it hosts an application of that environment
        const applications = await this.applicationRepo.find({
            where: { environment: { type: environment } },
            relations: { server: true },
        });
        const ids = new Set(applications.map((a) => a.server?.id));
        return servers.filter((s) => ids.has(s.id));
    }

    private async findLatestMetrics(serverIds: number[]) {
        const latest = await Promise.all(
            serverIds.map((serverId) =>
                this.metricRepo.findOne({
                    where: { serverId },
                    order: { timestamp: 'DESC', id: 'DESC' }
                }),
            ),
        );
        return latest.filter((metric) => metric !== null);
    }

    private average(values: number[]) {
        if (!values.length) return null;
        const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
        return Math.round(mean * 10) / 10;
    }
}