import { IsString,IsNotEmpty,Matches } from "class-validator";


export class SendMessageDto{
    @IsNotEmpty()
    @IsString()
    @Matches(/\S/, { message: 'Message cannot contain only spaces' })
    content: string

    
}
