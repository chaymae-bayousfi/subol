import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { AuthenticatedRequest } from '../authenticated-request.interface';

interface JwtPayload {
    sub: string;
    iat?: number;
    exp?: number;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService){}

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