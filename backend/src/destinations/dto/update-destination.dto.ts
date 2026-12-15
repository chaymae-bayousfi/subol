import { IsString,
   IsOptional,
   IsEnum,
   IsNumber,
   IsArray,
   ArrayNotEmpty,
   IsNotEmpty,
   Matches,
  } from "class-validator";
import {TripDifficulty} from '../../generated/prisma/client';
import {Season} from '../../generated/prisma/client';
import {Region} from '../../generated/prisma/client';
export class UpdateDestinationDto {
  @IsString()
  @IsNotEmpty()
    @Matches(/\S/, {message: 'Name cannot only spaces'})
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;
 
  @IsEnum(TripDifficulty)
  @IsOptional()
 difficulty?: TripDifficulty;

  @IsEnum(Region)
  @IsOptional()
  region?: Region;
  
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
  @IsEnum(Season)
  season?: Season;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsString()
  mainImageUrl?: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsOptional()
  @IsString({ each: true })
  activities?: string[];
}
