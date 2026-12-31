import type { AlertSeverity, AlertStatus, ServerStatus } from '@/generics/enums';

export type Dashboard = {
    counts: { projects: number; servers: number; applications: number };
    servers: { up: number; down: number; maintenance: number };
    usage: { avgCpu: number | null; avgRam: number | null };
    fleet: { id: number; name: string; status: ServerStatus; cpu: number | null; ram: number | null }[];
    alerts: {
        active: number;
        bySeverity: Record<AlertSeverity, number>;
        recent: {
            id: number;
            message: string;
            serverName: string;
            severity: AlertSeverity;
            status: AlertStatus;
            createdAt: string
        }[];
    };
};

export type DashboardFilters = { projectId?: string; environment?: string; hours?: string };