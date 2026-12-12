
import {
	IsDateString,
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	MaxLength,
	MinLength,
	Min,
	Max,
	Matches
} from 'class-validator';

import { TripDifficulty } from '../../generated/prisma/enums';

export class CreateTripDto {
	@IsString()
	@IsNotEmpty()
	@MinLength(3)
	@MaxLength(100)
	title!: string;
	
	@IsOptional()
	@IsString()
	@MaxLength(2000)
	description?: string;
	
	@IsUUID()
	@IsNotEmpty()
	mainDestinationId!: string;
	
	@IsDateString()
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	startDate!: string;
	
	@IsDateString()
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	endDate!: string;
	
	@IsOptional()
	@IsInt()
	@Min(1)
	@Max(100)
	maxParticipants?: number;
	
	@IsOptional()
	@IsEnum(TripDifficulty)
	difficulty?: TripDifficulty;
}
