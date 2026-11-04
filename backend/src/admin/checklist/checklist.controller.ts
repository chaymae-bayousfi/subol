// import { Controller, Get , Param} from '@nestjs/common';
// import { ChecklistService } from './checklist.service'
// import type { CheckGuide, LineCheckmark } from './checklist.service';
// import { get } from 'http';


// @Controller('checklist')
// export class ChecklistController {
//     constructor(readonly ChecklistService: ChecklistService) {}
//     @Get()
//     getAllChecks(): CheckGuide{
//         return this.ChecklistService.findAll();
//     }
    
//     @Get(':id')
//     getCheckById(@Param('id') id: string): LineCheckmark{
//         return this.ChecklistService.findById(id);
//     }
// }
//old functions,