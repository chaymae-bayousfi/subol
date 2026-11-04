import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from "class-validator";


export class CreatePostDto {


	@IsString()
	@IsNotEmpty()
	@MaxLength(5000)
	content !: string;



	@IsOptional()
	@IsUUID()
	tripId ? : string;


	@IsOptional()
	@IsUUID()
	communityId ?: string;
}
