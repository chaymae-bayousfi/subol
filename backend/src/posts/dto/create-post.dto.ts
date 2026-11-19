import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength ,
		IsArray,ArrayMaxSize,ArrayUnique
} from "class-validator";


export class CreatePostDto {


	@IsString()
	@IsNotEmpty()
	@MaxLength(5000)
	content !: string;




	@IsOptional()
	@IsArray()
	@ArrayMaxSize(5)
	@ArrayUnique()
	@IsUUID('4', { each: true })
	fileIds?: string[];

	@IsOptional()
	@IsUUID()
	tripId ? : string;


	@IsOptional()
	@IsUUID()
	communityId ?: string;
}
