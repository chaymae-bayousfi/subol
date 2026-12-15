import { Body, Controller, Post, Get, Param,UseGuards,Req,Query,ParseUUIDPipe} from '@nestjs/common';
import { FriendsService } from './friends.service';
import { SendRequestDto } from '../chat/dto/send-request.dto';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SkipQueryDto } from '../common/dto/skip-query.dto';


@Controller('friends')
@UseGuards(JwtAuthGuard)
export class FriendsController {
    constructor(private readonly friends:FriendsService){}

    @Get()
    list_friends(@Req() request: AuthenticatedRequest,@Query() query: SkipQueryDto){
        return this.friends.list_friends_acc(request.user.id,query.skip)
    }
    @Get('requests')
    list_requests(@Req() request: AuthenticatedRequest,@Query() query: SkipQueryDto)
    {
        return this.friends.listPendingRequests(request.user.id,query.skip)
    }
    @Get('suggestions')
    suggestions(@Req() request: AuthenticatedRequest,@Query() query: SkipQueryDto) 
    {
        return this.friends.listSuggestions(request.user.id,query.skip);
    }
    @Post('request')
    request(@Req() request: AuthenticatedRequest,@Body() dto: SendRequestDto)
    {
        return this.friends.sendRequest(request.user.id,dto.receiverId)
    }
    @Post(':id/accept')
    accept(@Req() request: AuthenticatedRequest, @Param('id',ParseUUIDPipe) id: string)
    {
        return this.friends.acceptRequest(request.user.id,id)
    }
    @Post(':id/decline')
    decline(@Req() request: AuthenticatedRequest, @Param('id',ParseUUIDPipe) id: string)
    {
        return this.friends.declineRequest(request.user.id,id)
    }

    @Post(':id/remove')
    remove(@Req() request:AuthenticatedRequest, @Param('id',ParseUUIDPipe) id: string)
    {
        return this.friends.removeFriend(request.user.id,id)
    }
    @Post(':id/cancel')
    cancel(@Req() request: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string)
    {
        return this.friends.cancelRequest(request.user.id, id)
    }
}

