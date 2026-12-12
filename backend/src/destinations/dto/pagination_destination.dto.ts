import {Transform } from 'class-transformer';
import {IsInt, IsOptional,IsEnum, IsString, Max,Min, IsIn } from 'class-validator';
import {Season} from '../../generated/prisma/client';
import {Region} from '../../generated/prisma/client';
export class paginationQueryDto{
    
    @Transform(({value}) => value === undefined ? 6 : Number(value))
    @IsInt()
    @Min(1)
    page: number = 1;

    @Transform(({value}) => value === undefined ? 6 : Number(value))
    @IsInt()
    @Min(1)
    @Max(50)
    limit: number = 6;

    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsString()
    activity?: string;
    
    @IsEnum(Region)
    @IsOptional()
    region?: Region;
    
    @IsOptional()
    @IsEnum(Season)
    season?: Season;
    
    @IsOptional()
    @IsIn(['name-asc', 'name-desc'])
    sortBy?: string;
}