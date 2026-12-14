import { Transform } from "class-transformer";
import {IsInt, IsOptional, Max, Min, IsUUID} from 'class-validator';

export class CursorPaginationQueryDto {

	@IsOptional()
	@IsUUID()
	@IsUUID()
	cursor? :string;

	@Transform(({value}) => value === undefined ? 10 : Number(value))
	@IsInt()
	@Min(1)
	@Max(50)
	limit : number= 10;
}
