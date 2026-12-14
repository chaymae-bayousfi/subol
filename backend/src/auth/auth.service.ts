import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, UnauthorizedException } from "@nestjs/common";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { GoogleProfile } from "./authenticated-request.interface";
import { PrismaService } from "../prisma/prisma.service";
import * as bcrypt from 'bcrypt';
import { JwtService } from "@nestjs/jwt";
import { randomBytes, createHash } from "node:crypto";
import {forgetPasswordDto} from "./dto/forgetPassword.dto";
import { EmailService } from "../email/email.service";
import { ResetPasswordDto } from './dto/reset-password.dto';

import { Logger } from '@nestjs/common';

@Injectable()
export class AuthService {

    private readonly logger = new Logger(AuthService.name);

    constructor(private readonly prisma: PrismaService,
                private readonly jwtService: JwtService,
                private readonly emailService: EmailService,
                
    ){}

    private async createSessionTokens(userId: string){
        const accessToken = await this.jwtService.signAsync({
            sub: userId,
        });

        //refreshToken
        const refreshToken = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(refreshToken).digest("hex");
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await this.prisma.session.create({
            data: {
                userId,
                tokenHash,
                expiresAt,
            },
        });

        return {
            access_token: accessToken,
            refreshToken,
        };
    }

    async googleLogin(profile: GoogleProfile){

        if(!profile.emailVerified || !profile.email)
            throw new UnauthorizedException('Google email is not verified');

        const oauthAccount = await this.prisma.oAuthAccount.findUnique({
            where: {
                provider_providerAccountId: {
                    provider: 'google',
                    providerAccountId: profile.googleId,
                },
            },
            include: {
                user: {
                    include: {
                        role: true,
                    },
                },
            },
        });

        if(oauthAccount){
            if(!oauthAccount.user.isActive)
                throw new UnauthorizedException('Account is inactive');

            return {
                ...(await this.createSessionTokens(oauthAccount.user.id)),
                role: oauthAccount.user.role.name,
            };
        }

        const existingUser = await this.prisma.user.findUnique({
            where: {
                email: profile.email,
            },
            include:{
                role: true,
            },
        });

        if(existingUser){
            if(!existingUser.isActive)
                throw new UnauthorizedException('Account is inactive');

            await this.prisma.oAuthAccount.create({
                data: {
                    provider: 'google',
                    providerAccountId: profile.googleId,
                    userId: existingUser.id,
                },
            });

            return {
                ...(await this.createSessionTokens(existingUser.id)),
                role:existingUser.role.name,
            };
        }

        const userRole = await this.prisma.role.findUnique({
            where: {
                name: 'USER',
            },
        });

        if(!userRole)
            throw new InternalServerErrorException('Default USER role not found');

        const baseUsername = profile.email.split('@')[0];

        let userName = baseUsername;
        let counter = 1;

        while(await this.prisma.profile.findUnique({where: {userName}})) {
            userName = `${baseUsername}${counter}`;
            counter++;
        }
        const newUser = await this.prisma.user.create({
            data: {
                email: profile.email,
                roleId: userRole.id,
                isActive: true,

                profile: {
                    create: {
                        firstName: profile.firstName,
                        lastName: profile.lastName,
                        userName,
                    },
                },

                oauthAccounts: {
                    create: {
                        provider: 'google',
                        providerAccountId: profile.googleId,
                    },
                },
            },
        });

        return {
            ...(await this.createSessionTokens(newUser.id)),
            role: userRole.name,
        };
    }

    async register(data: RegisterDto){

        // check if email exist
        const existingUser = await this.prisma.user.findUnique({
            where: {email: data.email},
        });
        if(existingUser){
            throw new ConflictException('Email already registered');
        }

        // check if username exist
        const existProfile = await this.prisma.profile.findUnique({
            where:{userName: data.userName},
        });
        if(existProfile){
            throw new ConflictException('Username already taken');
        }

        //hash password
        const passwordHash = await bcrypt.hash(data.password, 12);

        //find role user
        const userRole = await this.prisma.role.findUnique({
            where: {name: "USER"},
        });
        if(!userRole){
            throw new InternalServerErrorException('Default USER role is not configured');
        }

        //create user and profile
        const user = await this.prisma.user.create({
            data:{
                email: data.email,
                passwordHash: passwordHash,
                role: {
                    connect: {id: userRole.id}
                },
                profile: {
                    create: {
                        firstName: data.firstName,
                        lastName: data.lastName,
                        userName: data.userName,
                    },
                },
            },
            include: {
                profile: true,
                role: true,
            },
        });
        return {
            message: "Account created successfully",
            user: {
                id: user.id,
                email: user.email,
                role: user.role.name,
                profile:{
                    firstName: user.profile?.firstName,
                    lastName: user.profile?.lastName,
                    userName: user.profile?.userName,
                }
            }
        };
    }

    async login(data: LoginDto){
        const user = await this.prisma.user.findUnique({
            where: { email: data.email }
        });

        if(!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        if(!user || !user.passwordHash)
            throw new UnauthorizedException('Invalid credentials');
        const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);
        if(!isPasswordValid){
            throw new UnauthorizedException('Invalid credentials');
        }

        if(!user.isActive){
            throw new UnauthorizedException('Account is inactive');
        }

        const tokens = await this.createSessionTokens(user.id);
        return {
            message: 'Login successful',
            ...tokens,
        };
    }

    async refresh(refreshToken: string){
        if(!refreshToken)
            throw new UnauthorizedException('Refresh token missing');

        const tokenHash = createHash("sha256").update(refreshToken).digest("hex");

        const session = await this.prisma.session.findFirst({
            where: {
                tokenHash,
                expiresAt: {
                    gt: new Date(),
                },
            },
            include: {
                user: true,
            },
        });

        if(!session || !session.user.isActive){
            throw new UnauthorizedException('Invalid or expired refresh token');
        }

        const accessToken = await this.jwtService.signAsync({
            sub: session.user.id,
        });

        const newRefreshToken = randomBytes(32).toString("hex");
        const newTokenHash = createHash("sha256").update(newRefreshToken).digest("hex");
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        const updated = await this.prisma.session.updateMany({
            where: {
                id: session.id,
                tokenHash,
                expiresAt: {
                    gt: new Date(),
                },
            },
            data: {
               tokenHash: newTokenHash,
               expiresAt,
            },
        });

        if(updated.count !== 1){
            throw new UnauthorizedException('Refresh token already used or expired');
        }
        return {
            access_token: accessToken,
            refresh_token: newRefreshToken,
        };
    }

    async logout(refreshToken: string){
        if (!refreshToken)
            return ;

        const tokenHash = createHash("sha256").update(refreshToken).digest("hex");

        await this.prisma.session.deleteMany({
            where: {
                tokenHash,
            },
        });
    }

    async getMe(userId: string){
        const user = await this.prisma.user.findUnique({
            where: {
                id: userId,
            },
            select: {
                id: true,
                email: true,
                isActive: true,
                role: {
                    select: {
                        name: true,
                    },
                },
                profile: {
                    select: {
                        firstName: true,
                        lastName: true,
                        userName: true,
                        avatarUrl: true,
                    },
                },
            },
        });

        if(!user || !user.isActive)
            throw new UnauthorizedException('User not found or inactive');

        return user;
    }

    async forgetPassword(data: forgetPasswordDto){

        const genericMessage = 'If an account exists with this email, you will receive a password reset link.';

        const user = await this.prisma.user.findUnique({
            where: {
                email: data.email
            },
        });

        if(!user){
           return {
                message: genericMessage
            };
        }

        const restToken = randomBytes(32).toString('hex');
        const tokenHash = createHash("sha256").update(restToken).digest("hex");
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

         // 6. Save or replace the user's reset token
        await this.prisma.passwordResetToken.upsert({
            where: {
                userId: user.id,
            },
            update: {
                tokenHash,
                expiresAt,
            },
            create: {
                userId: user.id,
                tokenHash,
                expiresAt,
            },
        });

        const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${restToken}`;

        try {
            await this.emailService.sendPasswordResetEmail(user.email, resetLink);
        } catch (error) {
            this.logger.error('Failed to send password reset email', error);
        }
        
        return {
            message: genericMessage,
        }
    }

    async resetPassword(data: ResetPasswordDto){
        const tokenHash = createHash('sha256').update(data.token).digest('hex');

        const resetToken = await this.prisma.passwordResetToken.findUnique({
            where: {
                tokenHash,
            },
            include: {
                user: true,
            } 
        });

        if(!resetToken){
            throw new BadRequestException('Invalid  reset link.');
        }

        if(resetToken.expiresAt < new Date()){
            await this.prisma.passwordResetToken.delete({
                where:{
                    userId: resetToken.userId
                },
            });

            throw new BadRequestException('expired reset link.');
        }

        const passwordHash = await bcrypt.hash(data.newPassword, 12);

        await this.prisma.$transaction([
            this.prisma.user.update({
                where: {id: resetToken.userId},
                data: {passwordHash},
            }),

            this.prisma.passwordResetToken.delete({
                where: {userId: resetToken.userId},
            }),

            this.prisma.session.deleteMany({
                where: { userId: resetToken.userId },
            }),
        ]);

        return {
            message: 'Your password has been reset successfully.'
        };
    }
}
