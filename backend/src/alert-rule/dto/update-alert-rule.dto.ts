import { AlertSeverity } from '@/common/enums/severity.enum.js';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { MetricType } from '../../common/enums/metric-type.enum.js';

export class UpdateAlertRuleDto {
    @IsEnum(MetricType)
    @IsOptional()
    metricType: MetricType

    @IsNumber()
    threshold: number

    @IsEnum(AlertSeverity)
    @IsOptional()
    severity: AlertSeverity

    @IsNumber()
    @IsOptional()
    serverId: number
}
