import { EnvironmentType } from '@/common/enums/environment-type.enum.js';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';

export class DashboardQueryDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    projectId?: number

    @IsOptional()
    @IsEnum(EnvironmentType)
    environment?: EnvironmentType

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(720)
    hours?: number
}