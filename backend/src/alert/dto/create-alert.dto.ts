import { IsEnum, IsNotEmpty, IsNumber, IsString } from "class-validator"
import { AlertSeverity } from "../../common/enums/severity.enum.js"
import { AlertStatus } from "../../common/enums/status.enum.js"

export class CreateAlertDto {
    @IsString()
    @IsNotEmpty()
    message: string

    @IsEnum(AlertSeverity)
    severity: AlertSeverity

    @IsEnum(AlertStatus)
    status: AlertStatus

    @IsNumber()
    alertRuleId: number
}
