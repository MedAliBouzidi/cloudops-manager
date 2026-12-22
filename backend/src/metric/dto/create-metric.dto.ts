import { IsBoolean, IsDate, IsNotEmpty, IsNumber } from "class-validator"

export class CreateMetricDto {
    @IsNumber()
    @IsNotEmpty()
    cpuUsage: number

    @IsNumber()
    ramUsage: number

    @IsBoolean()
    isUp: boolean

    @IsDate()
    timestamp: Date

    @IsNumber()
    serverId: number
}
