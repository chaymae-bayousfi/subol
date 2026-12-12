import { Transform } from "class-transformer/types/decorators/transform.decorator";
import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateProfileDto {

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    firstName?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    lastName?: string;

    @IsOptional()
    @Transform(({ value }) => value?.trim?.() ?? value)
    @IsString()
    @MinLength(3)
    @MaxLength(30)
    userName?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    location?: string;

    @IsOptional()
    @IsString()
    @MaxLength(200)
    bio?: string;
}