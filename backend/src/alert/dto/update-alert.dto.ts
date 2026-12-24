import { IsString, IsEnum, IsNumber, IsOptional } from 'class-validator';
import { AlertSeverity } from '../../common/enums/severity.enum.js';
import { AlertStatus } from '../../common/enums/status.enum.js';

export class UpdateAlertDto {
    @IsString()
    @IsOptional()
    message: string

    @IsEnum(AlertSeverity)
    @IsOptional()
    severity: AlertSeverity

    @IsEnum(AlertStatus)
    @IsOptional()
    status: AlertStatus

    @IsNumber()
    @IsOptional()
    alertRuleId: number
}
