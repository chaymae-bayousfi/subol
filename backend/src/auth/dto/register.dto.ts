import { IsEmail, IsString, MaxLength, MinLength } from "class-validator";
import { Transform } from "class-transformer";
import { Matches } from "class-validator";

export class RegisterDto {
    @Transform(({ value }) => value?.trim?.() ?? value)
    @IsEmail()
    email: string;

    @IsString()
    @MinLength(8)
    @Matches(/[0-9]/, {
        message: "Password must contain at least one number",
    })
    @Matches(/[^A-Za-z0-9]/, {
        message: "Password must contain at least one special character",
    })
    password: string;

    @Transform(({ value }) => value?.trim?.() ?? value)
    @IsString()
    @MinLength(2)
    firstName: string;

    @Transform(({ value }) => value?.trim?.() ?? value)
    @IsString()
    @MinLength(2)
    lastName: string;

    @Transform(({ value }) => value?.trim?.() ?? value)
    @IsString()
    @MinLength(3)
    @MaxLength(30)
    userName: string;
}