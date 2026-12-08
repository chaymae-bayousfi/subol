import { Controller, Get, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { RbacPermissionsGuard } from '../rbac/guards/rbac-permissions.guard';
import { RbacPermissions } from '../rbac/decorators/rbac-permissions.decorator';
import { PERMISSIONS } from '../rbac/dto/rbac-permissions.constants';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard, RbacPermissionsGuard)
@Controller('admin/analytics')
export class AnalyticsController {
    constructor(private analyticsService: AnalyticsService) {}

  @Get('growth')
  @RbacPermissions(PERMISSIONS.ANALYTICS_VIEW)
  getGrowth() {
    return this.analyticsService.getGrowth(7);
  }
}
