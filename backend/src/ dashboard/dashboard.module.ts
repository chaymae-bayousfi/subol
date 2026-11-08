import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DashboardController } from "./dashboard.controller";
import { DashboardService } from "./dashboard.service";

@Module({
    imports: [PrismaModule],
    controllers: [DashboardController],
    providers: [DashboardService, JwtAuthGuard]
})
export class DashboardModule{}