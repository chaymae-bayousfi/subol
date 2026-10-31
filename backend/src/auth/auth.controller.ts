import {Body, Controller, Get, Post, Req, Res, UseGuards} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import type { AuthenticatedRequest } from './authenticated-request.interface';
import type { Request, Response } from "express";


@Controller('auth')
export class AuthController {

    constructor(private readonly authservice: AuthService){}

    @Post('register')
    register(@Body() data:RegisterDto) {
        return this.authservice.register(data);
    }

    @Post('login')
    async login(@Body() data:LoginDto,
          @Res({passthrough: true}) response: Response,
    ) { //passthrought: nest is the responsible of sending json auto
        const {message, access_token, refreshToken} = await this.authservice.login(data);
        
        response.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/auth',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return {
            message,
            access_token,
        };
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    getMe(@Req() request: AuthenticatedRequest) {

        return {
            message: 'Authenticated user',
            userId: request.user?.id,
        };
    }

    @Post('refresh')
    async refresh(@Req() request: Request,
            @Res({passthrough: true}) response: Response    
    ) {
        const refreshToken = request.cookies?.refresh_token;

        const tokens = await this.authservice.refresh(refreshToken);

        response.cookie('refresh_token', tokens.refresh_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/auth',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return {
            access_token: tokens.access_token
        };
    }
}
