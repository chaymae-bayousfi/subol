import {Body, Controller, Get, Post, Req, UseGuards} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import type { AuthenticatedRequest } from './authenticated-request.interface';

@Controller('auth')
export class AuthController {

    constructor(private readonly authservice: AuthService){}

    @Post('register')
    register(@Body() data:RegisterDto) {
        return this.authservice.register(data);
    }

    @Post('login')
    login(@Body() data:LoginDto) {
        return this.authservice.login(data);
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    getMe(@Req() request: AuthenticatedRequest) {

        return {
            message: 'Authenticated user',
            userId: request.user?.id,
        };
    }
}
