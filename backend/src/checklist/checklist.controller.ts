import { Body, Controller, Req, Get, Param, ParseIntPipe, Patch, UseGuards } from '@nestjs/common';
import { ChecklistProgressService } from './checklist-progress.service';
import { UpdateChecklistItemDto } from './dto/update-checklist-item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';

@UseGuards(JwtAuthGuard)
@Controller('trips/:tripId/checklist/')
export class ChecklistController {
    constructor(private readonly checklistProgressService: ChecklistProgressService,) {}
    @Get('data')
    findTripChecklist(@Param('tripId') tripId: string, @Req() req: AuthenticatedRequest) {
        return this.checklistProgressService.findTripChecklist(tripId, req.user.id);
    }
    
    @Patch(':categoryId/items/:itemId')
    updateItem( @Param('tripId') tripId: string, @Param('categoryId', ParseIntPipe) categoryId: number, @Param('itemId') itemId: string, @Body() dto: UpdateChecklistItemDto, @Req() req: AuthenticatedRequest) {
        return this.checklistProgressService.updateItem( tripId, req.user.id, categoryId, itemId, dto);
    }
}