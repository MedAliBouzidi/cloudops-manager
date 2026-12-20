import { IsEnum, IsNotEmpty, IsNumber, IsString } from "class-validator"
import { EnvironmentType } from "../enums/type.enum.js"

export class CreateEnvironmentDto {
    @IsString()
    @IsNotEmpty()
    name: string

    @IsEnum(EnvironmentType)
    @IsNotEmpty()
    type: EnvironmentType

    @IsNumber()
    @IsNotEmpty()
    projectId: number
}