import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { ApplicationStatus } from "../../common/enums/application-status.enum.js";

export class CreateApplicationDto {
    @IsString()
    @IsNotEmpty()
    name: string

    @IsString()
    @IsNotEmpty()
    version: string

    @IsEnum(ApplicationStatus)
    status: ApplicationStatus

    @IsNumber()
    serverId: number;

    @IsNumber()
    @IsOptional()
    environmentId: number | null;
}
