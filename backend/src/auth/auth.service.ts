import { ConflictException, Injectable, InternalServerErrorException, UnauthorizedException } from "@nestjs/common";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

import { PrismaService } from "../prisma/prisma.service";
import * as bcrypt from 'bcrypt';
import { JwtService } from "@nestjs/jwt";
import { randomBytes, createHash } from "node:crypto";

@Injectable()
export class AuthService {

    constructor(private readonly prisma: PrismaService,
                private readonly jwtService: JwtService,
    ){}

    async register(data: RegisterDto){

        // check if email exist
        const existingUser = await this.prisma.user.findUnique({
            where: {email: data.email},
        });
        if(existingUser){
            throw new ConflictException('Email already registerd');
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
            message: "account creted successfuly",
            user: {
                id: user.id,
                email: user.email,
                role: user.role.name,
                profile:{
                    firstName: user.profile?.firstName,
                    lastNmae: user.profile?.lastName,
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
            throw new UnauthorizedException('Invalide credentials');
        }

        const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);
        if(!isPasswordValid){
            throw new UnauthorizedException('Invalide credentials');
        }

        if(!user.isActive){
            throw new UnauthorizedException('Invalide credentials');
        }

        //accessToken
        const payload = {
            sub: user.id,
        };
        const accessToken = await this.jwtService.signAsync(payload);

        //refreshToken
        const refreshToken = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(refreshToken).digest("hex");
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await this.prisma.session.create({
            data: {
                userId: user.id,
                tokenHash,
                expiresAt,
            },
        });

        return {
            message: 'Login successful',
            access_token: accessToken,
            refreshToken,
        };
    }
}