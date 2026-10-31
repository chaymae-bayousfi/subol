import { IsNotEmpty, IsString, Min, Max, IsOptional} from "class-validator";


export class CreateCommunityDto {

	@IsString()
	@IsNotEmpty()
	@Min(3)
	@Max(100)
	name:	string;

	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@Max(2000)
	description?: string;



}
