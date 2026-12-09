import {  IsString,IsOptional,IsEnum } from "class-validator";
import {TripDifficulty} from '../../generated/prisma/client';
export class UpdateActivityDto {
    @IsString()
    @IsOptional()
    name: string;
    @IsOptional()
    @IsString()
    description?: string;
    @IsOptional()
   @IsEnum(TripDifficulty)
   difficulty?: TripDifficulty;
   @IsString()
    @IsOptional()
   category?: string;
   
   @IsString()
    @IsOptional()
    location?: string;

}
