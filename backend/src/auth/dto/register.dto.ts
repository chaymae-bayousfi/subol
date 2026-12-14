import {
    IsEmail,
    IsString,
    MaxLength,
    MinLength,
    Matches,
    IsBoolean,
    Equals,
} from "class-validator";

import { Transform } from "class-transformer";
export class RegisterDto {
    @Transform(({ value }) =>
        typeof value === "string" ? value.trim().toLowerCase() : value
    )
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
    @Matches(/[A-Z]/, {
        message: "Password must contain at least one uppercase letter",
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

    @IsBoolean()
    @Equals(true, {
        message: "You must accept the terms and conditions",
    })
    acceptedTerms: boolean;
}