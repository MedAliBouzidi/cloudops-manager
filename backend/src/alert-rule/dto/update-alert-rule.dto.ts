import { Severity } from '@/alert/enums/severity.enum.js';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { MetricType } from '../enums/metric-type.enum.js';

export class UpdateAlertRuleDto {
    @IsEnum(MetricType)
    @IsOptional()
    metricType: MetricType

    @IsNumber()
    threshold: number

    @IsEnum(Severity)
    @IsOptional()
    severity: Severity

    @IsNumber()
    @IsOptional()
    serverId: number
}
