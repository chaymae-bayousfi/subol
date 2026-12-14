import { Module } from "@nestjs/common";
import {JwtModule} from "@nestjs/jwt";
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from "@nestjs/passport";

import { PrismaModule } from "../prisma/prisma.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AdminGuard } from './guards/admin.guard';

import { GoogleStrategy } from "./strategies/google.strategy";
import { GoogleAuthGuard } from "./guards/google-auth.guard";
import { EmailModule } from "../email/email.module";
@Module({
    imports: [PrismaModule,
        EmailModule,
        ConfigModule.forRoot(),
        PassportModule.register({session: false}),// Disable Passport sessions (we use JWT authentication instead)

        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.getOrThrow<string>('JWT_SECRET'),
                signOptions: {
                    expiresIn: '15m',
                },
            }),
        }),
    ],
    controllers: [AuthController],
    providers:[AuthService, JwtAuthGuard, GoogleStrategy, GoogleAuthGuard, AdminGuard],
    exports: [JwtModule, JwtAuthGuard, AdminGuard],
})
export class AuthModule {}
