import { IsEnum, IsNumber } from "class-validator"
import { MetricType } from "../../common/enums/metric-type.enum.js"
import { AlertSeverity } from "@/common/enums/severity.enum.js"

export class CreateAlertRuleDto {
    @IsEnum(MetricType)
    metricType: MetricType

    @IsNumber()
    threshold: number

    @IsEnum(AlertSeverity)
    severity: AlertSeverity

    @IsNumber()
    serverId: number
}
