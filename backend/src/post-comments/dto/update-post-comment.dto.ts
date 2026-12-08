import { PartialType } from "@nestjs/swagger";
import { CreateCommentDto } from "./create-post-comment.dto";

export class UpdateCommentDto extends PartialType(CreateCommentDto) {}
