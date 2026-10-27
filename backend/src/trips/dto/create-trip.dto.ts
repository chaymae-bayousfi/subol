import { IsDateString, IsEnum, IsInt, IsNotEmpty,
	IsOptional, IsString,
	IsUUID, MaxLength, MinLength, Min, Max } from "class-validator";
import { TripDifficulty, TripStatus } from "../../generated/prisma/enums";

export class CreateTripDto{
	// to remove once the authetification is implemented !!!!!
	@IsUUID()
	creatorId!:string;



	@IsString()
	@IsNotEmpty()
	@MinLength(3)
	@MaxLength(100)
	title!: string;


	@IsOptional()
	@IsString()
	@MaxLength(2000)
	description?: string;


	@IsString()
	@IsNotEmpty()
	@MinLength(3)
	@MaxLength(50)
	destination : string;

	@IsDateString()
	startDate!:string;


	@IsDateString()
	endDate!: string;

	@IsInt()
	@Min(1)
	@Max(100)
	maxParticipants?: number;

	@IsOptional()
	@IsEnum(TripStatus)
	status?: TripStatus;

	@IsEnum(TripDifficulty)
	difficulty?:'BEGINNER'| 'INTERMEDIATE'|'EXPERT'
}
