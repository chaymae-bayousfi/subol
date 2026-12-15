import { Controller,Get,UseGuards,Req,Patch,Param,ParseUUIDPipe,Query} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SkipQueryDto } from '../common/dto/skip-query.dto';


@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
    constructor(private readonly notif:NotificationsService){}
    @Get()
    get_notif(@Req() request: AuthenticatedRequest,@Query() query: SkipQueryDto)
    {
        return this.notif.getNotifications(request.user.id,query.skip)
    }

    @Get('unread-count')
    unreadCount(@Req() request: AuthenticatedRequest)
    {
        return this.notif.getUnreadCount(request.user.id)
    }

    @Patch('read-all')
    readAll(@Req() request: AuthenticatedRequest)
    {
        return this.notif.markAllAsRead(request.user.id)
    }

    @Patch(':id/read')
    readOne(@Req() request: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string)
    {
        return this.notif.markNotifAsRead(id, request.user.id)
    }
}
