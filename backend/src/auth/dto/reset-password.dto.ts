
import {
    IsNotEmpty,
    IsString,
    MinLength,
    Matches,
} from "class-validator";

export class ResetPasswordDto {
    @IsString()
    @IsNotEmpty()
    token: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @Matches(/[0-9]/, {
        message: "Password must contain at least one number",
    })
    @Matches(/[^A-Za-z0-9]/, {
        message: "Password must contain at least one special character",
    })
    newPassword: string;
}
