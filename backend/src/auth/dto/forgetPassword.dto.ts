import { IsEmail, IsNotEmpty } from "class-validator";
import { Transform } from "class-transformer";

export class forgetPasswordDto {
    @Transform(({ value }) =>
        typeof value === "string" ? value.trim().toLowerCase() : value
    )
    @IsEmail()
    @IsNotEmpty()
    email: string
}