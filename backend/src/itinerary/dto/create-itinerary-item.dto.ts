import { IsDateString, IsNotEmpty,
	IsOptional, IsString, MaxLength,
	 MinLength, IsInt, Min,
	 IsUUID} from "class-validator";



export class CreateItineraryItemDto {

	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	@MaxLength(100)
	title!: string;

	@IsUUID()
	destinationId!: string;

	@IsUUID()
	activityId!: string;

	@IsOptional()
	@IsString()
	@MaxLength(2000)
	description?: string;

	@IsDateString()
	startAt!: string;


	@IsDateString()
	endAt!: string;


	@IsInt()
	@Min(1)
	order: number;
}
