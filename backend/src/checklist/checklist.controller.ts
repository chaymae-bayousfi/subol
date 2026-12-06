import { Body, Controller, Req, Get, Param, ParseIntPipe, Patch, UseGuards} from '@nestjs/common';
import { ChecklistProgressService } from './checklist-progress.service';
import { UpdateChecklistItemDto } from './dto/update-checklist-item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('trips/:tripId/checklist/')
export class ChecklistController {
    constructor(private readonly checklistProgressService: ChecklistProgressService,) {}
    @Get('data')
    findTripChecklist(@Param('tripId') tripId: string) {
        return this.checklistProgressService.findTripChecklist(tripId);
    }
    
    @Patch(':categoryId/items/:itemId')
    updateItem( @Param('tripId') tripId: string, @Param('categoryId', ParseIntPipe) categoryId: number,
             @Param('itemId') itemId: string, @Body() dto: UpdateChecklistItemDto) {
        return this.checklistProgressService.updateItem( tripId, categoryId, itemId, dto);
    }
}