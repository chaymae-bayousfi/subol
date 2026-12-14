import { Transform } from "class-transformer";
import {IsInt, IsOptional,IsUUID, Max, Min, IsNotEmpty} from 'class-validator';

export class CursorPaginationQueryDto {

	@IsOptional()
	@IsUUID()
	@IsNotEmpty()
	cursor? :string;

	@Transform(({value}) => value === undefined ? 10 : Number(value))
	@IsInt()
	@Min(1)
	@Max(50)
	limit : number= 10;
}
