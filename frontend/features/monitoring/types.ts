import type { ApplicationStatus, MetricType, ServerStatus } from '@/generics/enums';

export type Server = {
    id: number;
    name: string;
    provider: string;
    region: string;
    cpu: number;
    ram: number;
    storage: number;
    ip: string;
    status: ServerStatus;
    project: { name: string } | null;
};

export type Metric = { id: number; cpuUsage: number; ramUsage: number; isUp: boolean; timestamp: string };

export type AlertRule = { id: number; metricType: MetricType; threshold: number };

export type Application = {
    id: number;
    name: string;
    version: string;
    status: ApplicationStatus;
    environment: { name: string } | null;
};