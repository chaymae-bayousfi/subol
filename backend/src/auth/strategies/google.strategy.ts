import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { CookieStateStore } from './cookie-state.store';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google'){
    constructor(configService: ConfigService){
        super({
             // Public identifier of our application registered in Google Cloud.
            clientID: configService.getOrThrow<string>('GOOGLE_CLIENT_ID'),

            // Private key used by our backend during the OAuth token exchange.
            clientSecret: configService.getOrThrow<string>('GOOGLE_CLIENT_SECRET'),

            // URL where Google redirects the user after authentication.
            callbackURL: configService.getOrThrow<string>('GOOGLE_CALLBACK_URL'),

            // Permissions requesting the user's basic profile and email.
            scope: ['openid', 'email', 'profile'],

            // Store for managing the OAuth state.
            store: new CookieStateStore() as any,
        });
    }

    // Passport calls this method automatically after successful Google authentication.
    // The object returned by validate() is assigned to request.user.
    async validate(accessToken: string,
                    _refreshToken: string,
                    _profile: Profile,
    ){
      //Google OpenID Connect UserInfo Endpoint.
      const response = await fetch('https://openidconnect.googleapis.com/v1/userinfo',
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
      );

      if(!response.ok)
          throw new UnauthorizedException('Unable to retrieve Google user information');

      const googleUser = await response.json();

      if(!googleUser.email || googleUser.email_verified !== true)
          throw new UnauthorizedException('Google email is not verified');

      
      return {
        googleId: googleUser.sub,
        email: googleUser.email,
        firstName:googleUser.given_name || 'Google',
        lastName: googleUser.family_name || 'User',
        emailVerified: true,
      };    
    }
}