import { IsString,
   IsOptional,
   IsEnum,
   IsNumber,
   IsArray,
  } from "class-validator";
import {TripDifficulty} from '../../generated/prisma/client';
export class UpdateDestinationDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;
 @IsEnum(TripDifficulty)
  @IsOptional()
 difficulty?: TripDifficulty;

 @IsString()
  @IsOptional()
 region?: string;
  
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
