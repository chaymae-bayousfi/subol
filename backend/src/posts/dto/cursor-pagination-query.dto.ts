import { Transform } from "class-transformer";
import {IsInt, IsOptional, IsString, Max, Min} from 'class-validator';

export class CursorPaginationQueryDto {

	@IsOptional()
	@IsString()
	cursor? :string;

	@Transform(({value}) => value === undefined ? 10 : Number(value))
	@IsInt()
	@Min(1)
	@Max(10)
	limit : number= 10;
}
