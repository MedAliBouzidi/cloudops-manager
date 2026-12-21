import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CreateApplicationDto {
    @IsString()
    @IsNotEmpty()
    name: string

    @IsString()
    @IsNotEmpty()
    version: string

    @IsString()
    @IsNotEmpty()
    status: string

    @IsNumber()
    @IsNotEmpty()
    serverId: number;

    @IsNumber()
    @IsOptional()
    environmentId: number | null;
}
