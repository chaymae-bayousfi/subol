import { IsNotEmpty,
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  ArrayNotEmpty,
 } from "class-validator";
import {TripDifficulty} from '../../generated/prisma/client';
import { IsArray } from "class-validator";
import {Season} from '../../generated/prisma/client';
import {Region} from '../../generated/prisma/client';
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

@IsNotEmpty()
@IsEnum(Region)
region: Region;
 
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
  @IsString({ each: true })
  activities: string[];
}
