import { Module } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { AuthModule } from '../auth/auth.module';
import { RbacModule } from '../rbac/rbac.module';

@Module({
    imports: [ AuthModule, RbacModule],
    controllers: [AnalyticsController],
    providers: [AnalyticsService]
})
export class AnalyticsModule {}
