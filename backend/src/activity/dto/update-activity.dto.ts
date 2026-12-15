import {  IsString,IsOptional,IsEnum, Matches, IsNotEmpty } from "class-validator";
import {TripDifficulty} from '../../generated/prisma/client';
import {ActivityCategory} from '../../generated/prisma/client';

export class UpdateActivityDto {
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/, {message: 'Name cannot only spaces'})
    @IsOptional()
    name?: string;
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
