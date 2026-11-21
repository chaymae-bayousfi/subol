import { Controller, Get } from '@nestjs/common';
import { CardstatsService } from './cardstats.service';

@Controller('admin/cardstats')
export class CardstatsController {
    constructor(private cardstatsService: CardstatsService) {}

    @Get('getstats')
    getstats(){
        return this.cardstatsService.getstats();
    }

    @Get('usermanagementstats')
    usermanagementstats(){
        return this.cardstatsService.userManagementstats();
    }
}
