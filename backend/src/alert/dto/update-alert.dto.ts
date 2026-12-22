import { IsString, IsEnum, IsNumber, IsOptional } from 'class-validator';
import { Severity } from '../enums/severity.enum.js';
import { AlertStatus } from '../enums/status.enum.js';

export class UpdateAlertDto {
    @IsString()
    @IsOptional()
    message: string

    @IsEnum(Severity)
    @IsOptional()
    severity: Severity

    @IsEnum(AlertStatus)
    @IsOptional()
    status: AlertStatus

    @IsNumber()
    @IsOptional()
    alertRuleId: number
}
