import { IsNotEmpty,
    IsString,
    IsOptional,
    IsEnum,
    IsNumber,
   } from "class-validator";
import {TripDifficulty} from '../../generated/prisma/client';
import { IsArray } from "class-validator";
export class CreateDestinationDto {
   @IsString()
   @IsNotEmpty()
   name: string;

   @IsNotEmpty()
   @IsString()
   description: string;

   @IsOptional()
  @IsEnum(TripDifficulty)
  difficulty?: TripDifficulty;

  @IsString()
  @IsNotEmpty()
  region: string;
   
   @IsString()
   @IsOptional()
  category?: string;

  @IsString()
   @IsOptional()
   location?: string;

   @IsNumber()
   @IsOptional()
   latitude?: number;

   @IsNumber()
   @IsOptional()
   longitude?: number;

   @IsOptional()
   @IsString()
   season?: string;

   @IsOptional()
   @IsString()
   duration?: string;

   @IsOptional()
   @IsString()
   mainImageUrl?: string;

   @IsArray()
   @IsOptional()
   @IsString({ each: true })
   activities?: string[];
}