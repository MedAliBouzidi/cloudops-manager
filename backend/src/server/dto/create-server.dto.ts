import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { ServerStatus } from "../../common/enums/server-status.enum.js";

export class CreateServerDto {
    @IsNotEmpty()
    @IsString()
    name: string

    @IsNotEmpty()
    @IsString()
    provider: string

    @IsString()
    @IsNotEmpty()
    region: string

    @IsNumber()
    cpu: number

    @IsNumber()
    ram: number

    @IsNumber()
    storage: number

    @IsNotEmpty()
    @IsString()
    ip: string

    @IsEnum(ServerStatus)
    status: ServerStatus

    @IsNumber()
    @IsOptional()
    projectId: number
}
