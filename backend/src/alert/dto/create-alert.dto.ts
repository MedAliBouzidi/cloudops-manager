import { IsEnum, IsNotEmpty, IsNumber, IsString } from "class-validator"
import { Severity } from "../enums/severity.enum.js"
import { AlertStatus } from "../enums/status.enum.js"

export class CreateAlertDto {
    @IsString()
    @IsNotEmpty()
    message: string

    @IsEnum(Severity)
    severity: Severity

    @IsEnum(AlertStatus)
    status: AlertStatus

    @IsNumber()
    alertRuleId: number
}
