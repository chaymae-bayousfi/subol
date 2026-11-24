import { Body, Controller, Post, Get, Param,ParseUUIDPipe, Query,UseGuards,Req } from '@nestjs/common';
import { FriendsService } from './friends.service';
import { SendRequestDto } from '../chat/dto/send-request.dto';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';



@Controller('friends')
@UseGuards(JwtAuthGuard)
export class FriendsController {
    constructor(private readonly friends:FriendsService){}

    @Get()
    list_friends(@Req() request: AuthenticatedRequest){
        return this.friends.list_friends_acc(request.user?.id!)
    }
    @Get('requests')
    list_requests(@Req() request: AuthenticatedRequest)
    {
        return this.friends.listPendingRequests(request.user?.id!)
    }
    @Get('suggestions')
    suggestions(@Req() request: AuthenticatedRequest) 
    {
        return this.friends.listSuggestions(request.user?.id!);
    }
    @Post('request')
    request(@Req() request: AuthenticatedRequest,@Body() dto: SendRequestDto)
    {
        return this.friends.sendRequest(request.user?.id!,dto.receiverId)
    }
    @Post(':id/accept')
    accept(@Req() request: AuthenticatedRequest, @Param('id') id: string)
    {
        return this.friends.acceptRequest(request.user?.id!,id)
    }
    @Post(':id/decline')
    decline(@Req() request: AuthenticatedRequest, @Param('id') id: string)
    {
        return this.friends.declineRequest(request.user?.id!,id)
    }

    @Post(':id/remove')
    remove(@Req() request:AuthenticatedRequest, @Param('id') id: string)
    {
        return this.friends.removeFriend(request.user?.id!,id)
    }
    @Post(':id/block')
    block(@Req() request:AuthenticatedRequest, @Param('id') usrid: string)
    {
        return this.friends.BlockUser(request.user?.id!,usrid)
    }
    @Post(':id/unblock')
    unblock(@Req() request:AuthenticatedRequest, @Param('id') usrid: string)
    {
        return this.friends.UnblockUser(request.user?.id!,usrid)
    }
    @Get('blocked')
    blockedList(@Req() request:AuthenticatedRequest)
    {
        return this.friends.listBlocked(request.user?.id!)
    }
}

