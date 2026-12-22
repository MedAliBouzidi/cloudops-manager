import { IsEnum } from 'class-validator';
import { AlertStatus } from '../enums/status.enum.js';

export class UpdateAlertStatusDto {
    @IsEnum(AlertStatus)
    status: AlertStatus
}
