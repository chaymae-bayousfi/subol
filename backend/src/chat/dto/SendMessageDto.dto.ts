import { IsString,IsNotEmpty,Matches, IsOptional } from "class-validator";


export class SendMessageDto{
    @IsNotEmpty()
    @IsString()
    @Matches(/\S/, { message: 'Message cannot contain only spaces' })
    @IsOptional()
    content?: string


}
