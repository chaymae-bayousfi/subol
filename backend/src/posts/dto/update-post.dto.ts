import { PartialType } from "@nestjs/swagger";
import { CreatePostDto } from "./create-post.dto";
import {
	IsArray,
	IsOptional,
	IsUUID,
	ArrayUnique,
	ArrayMaxSize,
} from 'class-validator';

export class UpdatePostDto extends PartialType(CreatePostDto) {

	@IsOptional()
	@IsArray()
	@ArrayUnique()
	@ArrayMaxSize(5)
	@IsUUID('4', { each: true })
	removeFileIds?: string[];
}
