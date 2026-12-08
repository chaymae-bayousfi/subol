import { Controller ,Get,UseGuards,Req} from '@nestjs/common';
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
}
