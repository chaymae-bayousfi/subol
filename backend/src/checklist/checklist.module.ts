import { Module } from '@nestjs/common';
import { ChecklistController } from './checklist.controller';
import { ChecklistService } from './checklist.service';
import { ChecklistProgressService } from './checklist-progress.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [ChecklistController],
    providers: [ChecklistService, ChecklistProgressService],
})
export class ChecklistModule {}