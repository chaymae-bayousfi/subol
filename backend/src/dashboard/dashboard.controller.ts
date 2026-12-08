import { Controller, Get, Req, UseGuards  } from "@nestjs/common";
import { DashboardService } from "./dashboard.service";

import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import type { AuthenticatedRequest } from "../auth/authenticated-request.interface";

@UseGuards(JwtAuthGuard)
@Controller('api/dashboard')
export class DashboardController{
    constructor(private readonly dashboardService: DashboardService){}

    @Get('stats')
    getStats(@Req() req: AuthenticatedRequest){
        return this.dashboardService.getStats(req.user.id);
    }

    @Get('featured-destinations')
    getFeaturedDestinations(){
        return this.dashboardService.getFeaturedDestinations();
    }

    @Get('upcoming-trips')
    getUpcomingTrips(@Req() req: AuthenticatedRequest){
        return this.dashboardService.getUpcomingTrips(req.user.id);
    }

    @Get('friends')
    getFriendsPreview(@Req() req: AuthenticatedRequest){
        return this.dashboardService.getFriendsPreview(req.user.id);
    }
}