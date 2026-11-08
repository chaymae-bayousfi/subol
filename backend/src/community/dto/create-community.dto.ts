import { IsNotEmpty, IsString, IsOptional, MinLength, MaxLength} from "class-validator";


export class CreateCommunityDto {

	@IsString()
	@IsNotEmpty()
	@MinLength(3)
	@MaxLength(100)
	name:	string;

	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@MaxLength(2000)
	description?: string;
}
