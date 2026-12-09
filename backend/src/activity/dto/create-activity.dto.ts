import { IsNotEmpty, IsString,IsOptional,IsEnum } from "class-validator";
import {TripDifficulty} from '../../generated/prisma/client';
export class CreateActivityDto {
    @IsString()
    @IsNotEmpty()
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
