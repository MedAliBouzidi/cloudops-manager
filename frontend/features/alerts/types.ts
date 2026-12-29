import type { AlertSeverity, AlertStatus, MetricType } from '@/generics/enums';

export type Alert = {
    id: number;
    message: string;
    severity: AlertSeverity;
    status: AlertStatus;
    createdAt: string;
    alertRule: { server: { name: string } | null } | null;
};

export type AlertRule = {
    id: number;
    metricType: MetricType;
    threshold: number;
    severity: AlertSeverity;
    server: { id: number; name: string } | null;
};

export type ServerOption = { id: number; name: string };

export type ActionState = { error?: string };