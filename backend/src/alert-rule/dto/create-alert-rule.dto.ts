import { IsEnum, IsNumber } from "class-validator"
import { MetricType } from "../enums/metric-type.enum.js"
import { Severity } from "@/alert/enums/severity.enum.js"

export class CreateAlertRuleDto {
    @IsEnum(MetricType)
    metricType: MetricType

    @IsNumber()
    threshold: number

    @IsEnum(Severity)
    severity: Severity

    @IsNumber()
    serverId: number
}
