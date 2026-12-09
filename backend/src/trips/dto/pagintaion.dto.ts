import { Transform } from "class-transformer";
import {IsInt, IsOptional, IsIn, Max, Min, IsString} from 'class-validator';

export class PaginationQueryDto {

	@Transform(({value}) => value === undefined ? 1 : Number(value))
	@IsInt()
	@Min(1)
	page :number = 1;

	@Transform(({value}) => value === undefined ? 12 : Number(value))
	@IsInt()
	@Min(1)
	@Max(50)
	limit : number= 12;


	@IsOptional()
	@IsIn(['ALL', 'UPCOMING', 'COMPLETED'])
	category: 'ALL' | 'UPCOMING' | 'COMPLETED' = 'ALL';

	@IsOptional()
	@IsIn(['ALL', 'MINE'])
	scope: 'ALL' | 'MINE' = 'ALL';

	@IsString()
	@IsOptional()
	search : string;
}
