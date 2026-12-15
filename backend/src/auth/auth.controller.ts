import {Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UnauthorizedException, UseGuards} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import type { AuthenticatedRequest } from './authenticated-request.interface';
import type { Request, Response } from "express";

// import { AdminGuard } from './guards/admin.guard';clear

import { GoogleAuthGuard } from './guards/google-auth.guard';
import type { GoogleProfile } from './authenticated-request.interface';
import {forgetPasswordDto} from './dto/forgetPassword.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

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
            httpOnly: true, // Prevent JavaScript from reading the cookie
            secure: process.env.NODE_ENV === 'production', // Use HTTPS only in production
            sameSite: 'lax', // Help protect against CSRF attacks
            path: '/api/auth',  // Send the cookie only to auth routes
            maxAge: 7 * 24 * 60 * 60 * 1000, // Cookie expires after 7 days
        });

        return {
            message,
            access_token,
        };
    }

    @Get('google')
    @UseGuards(GoogleAuthGuard)
    googleLogin(){
        
    }

    @Get('google/callback')
    @UseGuards(GoogleAuthGuard)
    async googleAuthRedirect(@Req() request: Request & {user: GoogleProfile},
            @Res() response: Response,
    ){
        if (response.headersSent) {
            return;
        }
        try {
            const { refreshToken, role} = await this.authservice.googleLogin(request.user);
    
            response.cookie('refresh_token', refreshToken, {
                httpOnly: true,
                secure:  process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/api/auth',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
    
            const dashboard = role === 'ADMIN' || role === 'MODERATOR' ? '/admin/dashboard' : '/dashboard';
            return response.redirect(`${process.env.FRONTEND_URL}${dashboard}`);
        } catch (error) {
            return response.redirect(`${process.env.FRONTEND_URL}/login?error=google_auth_failed`);
        }

    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    async getMe(@Req() request: AuthenticatedRequest) {

       return this.authservice.getMe(request.user!.id);
    }

    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    async refresh(@Req() request: Request,
            @Res({passthrough: true}) response: Response
    ) {
        const refreshToken = request.cookies?.refresh_token;

        try {
            const tokens = await this.authservice.refresh(refreshToken);

            response.cookie('refresh_token', tokens.refresh_token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/api/auth',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });

            return {
                access_token: tokens.access_token
            };
        } catch (error) {
            if (!(error instanceof UnauthorizedException)) {
                throw error;
            }

            response.clearCookie('refresh_token', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/api/auth',
            });

            return { authenticated: false };
        }
    }

    @Post('logout')
    async logout(@Req() request: Request,
           @Res({passthrough: true}) response: Response
    ){
        const refreshToken = request.cookies?.refresh_token;

        await this.authservice.logout(refreshToken);

        response.clearCookie('refresh_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/api/auth',
        });

        return {
            message: 'Logged out successfully'
        };
    }

    @Post('forgot-password')
    async forgetPassword(@Body() data: forgetPasswordDto){
        return await this.authservice.forgetPassword(data);
    }

    @Post('reset-password')
    async resetPassword(@Body() data: ResetPasswordDto){
        return await this.authservice.resetPassword(data);
    }
}
