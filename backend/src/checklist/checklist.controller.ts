import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch} from '@nestjs/common';
import { ChecklistProgressService } from './checklist-progress.service';
import { UpdateChecklistItemDto } from './dto/update-checklist-item.dto';

@Controller('trips/:tripId/checklist')
export class ChecklistController {
    constructor(private readonly checklistProgressService: ChecklistProgressService,) {}
    @Get()
    findTripChecklist(@Param('tripId') tripId: string) {
        return this.checklistProgressService.findTripChecklist(tripId);
    }
    
    @Patch(':categoryId/items/:itemId')
    updateItem( @Param('tripId') tripId: string, @Param('categoryId', ParseIntPipe) categoryId: number,
             @Param('itemId') itemId: string, @Body() dto: UpdateChecklistItemDto) {
        return this.checklistProgressService.updateItem( tripId, categoryId, itemId, dto);
    }
    //@Delete add it
}