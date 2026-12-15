import { Transform } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class SkipQueryDto {
  @Transform(({ value }) => (value === undefined ? 0 : Number(value)))
  @IsInt()
  @Min(0)
  @Max(100000)
  skip: number = 0;
}
