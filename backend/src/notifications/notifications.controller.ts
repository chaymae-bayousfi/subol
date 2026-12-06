import { Controller,Get,UseGuards,Req,Patch,Param,ParseUUIDPipe} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';



@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
    constructor(private readonly notif:NotificationsService){}
    @Get()
    get_notif(@Req() request: AuthenticatedRequest)
    {
        return this.notif.getNotifications(request.user?.id!,1,10)
    }

    @Patch(':id/read')
    readOne(@Req() request: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string)
    {
        return this.notif.markNotifAsRead(id, request.user?.id!)
    }
}
