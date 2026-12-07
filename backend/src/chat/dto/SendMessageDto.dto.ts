import { IsString,IsNotEmpty,Matches,MaxLength } from "class-validator";


export class SendMessageDto{
    @IsNotEmpty()
    @IsString()
    @MaxLength(2000)
    @Matches(/\S/, { message: 'Message cannot contain only spaces' })
    content: string

    
}

