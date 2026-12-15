import { IsNotEmpty, IsString,IsOptional,IsEnum, Matches } from "class-validator";
import {TripDifficulty} from '../../generated/prisma/client';
import {ActivityCategory} from '../../generated/prisma/client';
export class CreateActivityDto {
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/, {message: 'Name cannot only spaces'})
    name: string;
    
    @IsOptional()
    @IsString()
    description?: string;
    
    @IsOptional()
   @IsEnum(TripDifficulty)
   difficulty?: TripDifficulty;
   
   @IsOptional()
   @IsEnum(ActivityCategory)
   category?: ActivityCategory;
   
   @IsString()
    @IsOptional()
    location?: string;

}
