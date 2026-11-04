import { IsDateString, IsNotEmpty,
	IsOptional, IsString, MaxLength,
	 MinLength, IsInt, Min } from "class-validator";



export class CreateItineraryItemDto {

	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	@MaxLength(100)
	title!: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(150)
	destination!: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(150)
	activity!: string;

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
