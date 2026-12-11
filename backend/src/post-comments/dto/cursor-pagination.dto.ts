import { Transform } from "class-transformer";
import {IsInt, IsOptional, IsString, Max, Min, IsNotEmpty} from 'class-validator';

export class CursorPaginationQueryDto {

	@IsOptional()
	@IsString()
	@IsNotEmpty()
	cursor? :string;

	@Transform(({value}) => value === undefined ? 10 : Number(value))
	@IsInt()
	@Min(1)
	@Max(50)
	limit : number= 10;
}
