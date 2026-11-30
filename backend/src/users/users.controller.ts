import { Controller, Get, Delete, Param, Patch } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('admin/users')
export class UsersController {
    constructor(private usersService: UsersService) {}

    @Get('getstats')//addguard
    getstats(){
        return this.usersService.getstats();
    }

    @Get('usermanagementstats')//add admin guard
    usermanagementstats(){
        return this.usersService.userManagementstats();
    }

    @Get('profilecontent')//add admin guard
    profilecontent(){
        return this.usersService.profilecontent();
    }

    @Delete(':id') 
    removeUser(@Param('id') id: string) {
        return this.usersService.removeUser(id);
    }

    @Patch(':id') 
    isActive(@Param('id') id: string) {
        return this.usersService.isActive(id);
    }
}
