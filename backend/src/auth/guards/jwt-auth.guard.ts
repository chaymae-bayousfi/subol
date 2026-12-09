import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { AuthenticatedRequest } from '../authenticated-request.interface';
import { PrismaService } from "../../prisma/prisma.service";

interface JwtPayload {
    sub: string;
    iat?: number;
    exp?: number;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService,
            private readonly prisma: PrismaService
    ){}

    async canActivate(context: ExecutionContext): Promise<boolean> {
       const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
       
       const authorization = request.headers.authorization;

       if(!authorization){
            throw new UnauthorizedException('Missing token');
       }

       const [type, token] = authorization.split(' ');
       if(type !== 'Bearer' || !token){
            throw new UnauthorizedException('Invalid authorization header');
       }

       try{
          const payload = await this.jwtService.verifyAsync<JwtPayload>(token);

          const user = await this.prisma.user.findUnique({
               where: {
                    id: payload.sub,
               },
               select: {
                    id: true,
                    isActive: true,
               },
          });

          if (!user || !user.isActive) {
               throw new UnauthorizedException('Account is inactive or does not exist');
          }
          if(typeof payload.sub !== 'string' || !payload.sub){
               throw new UnauthorizedException('Invalid token payload');
          }

          request['user'] = {id: payload.sub};

          return true;
       } catch {
            throw new UnauthorizedException('Invalid or expired token');
       }
    }
}