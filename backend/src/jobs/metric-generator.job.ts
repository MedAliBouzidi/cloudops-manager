import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Cron, CronExpression } from '@nestjs/schedule'
import { InjectRepository } from '@nestjs/typeorm'
import { In, LessThan, Not, Repository } from 'typeorm'
import { AlertRule } from '@/alert-rule/entities/alert-rule.entity.js'
import { MetricType } from '@/common/enums/metric-type.enum.js'
import { AlertService } from '@/alert/alert.service.js'
import { Alert } from '@/alert/entities/alert.entity.js'
import { AlertSeverity } from '@/common/enums/severity.enum.js'
import { AlertStatus } from '@/common/enums/status.enum.js'
import { Server } from '@/server/entities/server.entity.js'
import { ServerStatus } from '@/common/enums/server-status.enum.js'
import { Metric } from '@/metric/entities/metric.entity.js'
import { PublishCommand, SNSClient } from '@aws-sdk/client-sns'

type Usage = { cpu: number; ram: number }
type Reading = Pick<Metric, 'serverId' | 'cpuUsage' | 'ramUsage' | 'isUp' | 'timestamp'>

@Injectable()
export class MetricGeneratorJob {
    private readonly logger = new Logger(MetricGeneratorJob.name)
    private readonly lastUsage = new Map<number, Usage>()
    private readonly sns = new SNSClient({})

    @InjectRepository(Metric) private metricRepo: Repository<Metric>
    @InjectRepository(Server) private serverRepo: Repository<Server>
    @InjectRepository(AlertRule) private alertRuleRepo: Repository<AlertRule>
    @InjectRepository(Alert) private alertRepo: Repository<Alert>

    constructor(
        private readonly alertService: AlertService,
        private readonly configService: ConfigService,
    ) { }

    @Cron(CronExpression.EVERY_5_SECONDS, {
        name: 'generate-metrics',
        waitForCompletion: true,
    })
    async generate() {
        const servers = await this.serverRepo.find()
        const timestamp = new Date()

        const metrics = servers
            .filter((server) => server.status === ServerStatus.UP)
            .map((server) => this.buildMetric(server, timestamp))

        if (!metrics.length) return;

        await this.metricRepo.insert(metrics);
        this.logSummary(metrics, servers.length);

        await this.evaluateAlerts(metrics, servers)
        await this.markServersDown(metrics);
    }

    @Cron(CronExpression.EVERY_10_MINUTES)
    async purgeOldMetrics() {
        await this.metricRepo.delete({ timestamp: LessThan(new Date(Date.now() - 3_600_000)) });
    }

    /** Raises an alert for each breached rule that has no unresolved alert yet */
    private async evaluateAlerts(metrics: Reading[], servers: Server[]) {
        const readings = new Map(metrics.map((m) => [m.serverId, m]))
        const serverNames = new Map(servers.map((s) => [s.id, s.name]))

        const rules = await this.alertRuleRepo.find({
            where: { server: { id: In([...readings.keys()]) } },
            relations: { server: true }
        })

        for (const rule of rules) {
            const reading = readings.get(rule.server.id)
            if (!reading || !this.isBreached(rule, reading)) continue

            const alreadyActive = await this.alertRepo.exists({
                where: { alertRule: { id: rule.id }, status: Not(AlertStatus.RESOLVED) },
            });
            if (alreadyActive) continue;

            const alert = await this.alertService.create({
                message: this.buildMessage(rule, reading, serverNames.get(rule.server.id)!),
                severity: rule.severity as AlertSeverity,
                status: AlertStatus.PENDING,
                alertRuleId: rule.id,
            });

            // a failed delivery must not stop the remaining rules
            try {
                await this.sendAlert(alert, rule, reading);
            } catch (error) {
                this.logger.error(`Failed to send alert ${alert.id}`, error);
            }
        }
    }

    private async markServersDown(metrics: Reading[]) {
        const downIds = metrics.filter((m) => !m.isUp).map((m) => m.serverId);
        if (!downIds.length) return;

        // the status condition avoids overwriting a change made during this run
        await this.serverRepo.update(
            { id: In(downIds), status: ServerStatus.UP },
            { status: ServerStatus.DOWN },
        );
        this.logger.warn(`Marked servers as DOWN: ${downIds.join(', ')}`);
    }

    private isBreached(rule: AlertRule, reading: Reading) {
        switch (rule.metricType) {
            case MetricType.CPU_USAGE:
                return reading.isUp && reading.cpuUsage > rule.threshold;
            case MetricType.MEMORY_USAGE:
                return reading.isUp && reading.ramUsage > rule.threshold;
            case MetricType.IS_UP:
                return !reading.isUp; // threshold is ignored
            default:
                return false;
        }
    }

    private buildMessage(rule: AlertRule, reading: Reading, serverName: string) {
        if (rule.metricType === MetricType.IS_UP) return `${serverName} is down`;

        const [label, value] = rule.metricType === MetricType.CPU_USAGE
            ? ['CPU', reading.cpuUsage]
            : ['RAM', reading.ramUsage];

        return `${label} usage on ${serverName} is ${value}% (threshold ${rule.threshold}%)`;
    }

    private async sendAlert(alert: Alert, rule: AlertRule, reading: Reading) {
        this.logger.warn(`[${alert.severity}] ${alert.message}`);

        const topicArn = this.configService.get<string>('SNS_TOPIC_ARN');
        if (!topicArn) return // local development: log only

        // SNS subjects must be ASCII and under 100 characters
        const subject = `[${alert.severity}] CloudOps alert: ${rule.server.name}`
            .replace(/[^\x20-\x7E]/g, '')
            .slice(0, 99)

        try {
            await this.sns.send(new PublishCommand({
                TopicArn: topicArn,
                Subject: subject,
                Message: this.buildEmailBody(alert, rule, reading),
            }))
        } catch (error) {
            const { name, message, stack } = error as Error;

            if (name === 'ExpiredToken' || name === 'ExpiredTokenException') {
                this.logger.error(`Alert ${alert.id} not emailed: AWS token expired`);
                return;
            }

            if (name === 'InvalidClientTokenId') {
                this.logger.error(`Alert ${alert.id} not emailed: invalid AWS credentials`);
                return;
            }

            this.logger.error(`Alert ${alert.id} not emailed: ${name}: ${message}`, stack);
        }
    }

    private buildEmailBody(alert: Alert, rule: AlertRule, reading: Reading) {
        const { server } = rule;
        const time = reading.timestamp.toLocaleString('en-GB', { timeZone: 'Africa/Tunis' });

        return [
            alert.message,
            '',
            `Alert ID : ${alert.id}`,
            `Severity : ${alert.severity}`,
            `Time     : ${time} (Tunis)`,
            '',
            'SERVER',
            `Name     : ${server.name} (ID ${server.id})`,
            `IP       : ${server.ip}`,
            `Provider : ${server.provider} / ${server.region}`,
            `Capacity : ${server.cpu} vCPU, ${server.ram} GB RAM`,
            '',
            'READING',
            `State    : ${reading.isUp ? 'UP' : 'DOWN'}`,
            `CPU      : ${reading.isUp ? `${reading.cpuUsage}%` : 'n/a'}`,
            `RAM      : ${reading.isUp ? `${reading.ramUsage}%` : 'n/a'}`,
            ...(rule.metricType === MetricType.IS_UP ? [] : [`Threshold: ${rule.threshold}% (${rule.metricType})`]),
            '',
            'Acknowledge or resolve this alert in CloudOps Manager. This rule will not fire again until it is resolved.',
        ].join('\n')
    }

    private buildMetric(server: Server, timestamp: Date) {
        // servers have a 2% chance of a blip
        const isProd = this.configService.get<string>('NODE_ENV') === 'production';
        const isUp = isProd || Math.random() > 0.02;

        if (!isUp) {
            return { serverId: server.id, cpuUsage: 0, ramUsage: 0, isUp, timestamp };
        }

        const last = this.lastUsage.get(server.id);
        const usage = {
            cpu: this.nextValue(last?.cpu, 15),
            ram: this.nextValue(last?.ram, 5),
        };
        this.lastUsage.set(server.id, usage);

        return { serverId: server.id, cpuUsage: usage.cpu, ramUsage: usage.ram, isUp, timestamp };
    }

    /** Random walk between 0 and 100, so charts look realistic instead of pure noise */
    private nextValue(previous: number | undefined, maxStep: number) {
        const value = previous === undefined
            ? 20 + Math.random() * 50
            : previous + (Math.random() * 2 - 1) * maxStep;

        return Math.round(Math.min(100, Math.max(0, value)));
    }

    private logSummary(metrics: Reading[], totalServers: number) {
        const up = metrics.filter((m) => m.isUp);
        const failed = metrics.length - up.length;
        const skipped = totalServers - metrics.length;
        const average = (values: number[]) =>
            values.length ? `${Math.round(values.reduce((a, b) => a + b, 0) / values.length)}%` : 'n/a';

        this.logger.debug(
            `Saved metrics for ${metrics.length}/${totalServers} servers ` +
            `(${skipped} skipped, status not UP): ${up.length} healthy, ${failed} unreachable | ` +
            `avg CPU ${average(up.map((m) => m.cpuUsage))}, avg RAM ${average(up.map((m) => m.ramUsage))}`,
        );
    }
}