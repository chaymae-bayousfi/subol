import {Body, Controller, Post} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';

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
}