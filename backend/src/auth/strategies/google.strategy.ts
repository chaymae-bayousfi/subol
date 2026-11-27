import { Injectable } from "@nestjs/common";
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';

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
            scope: ['email', 'profile'],
        });
    }

    // Passport calls this method automatically after successful Google authentication.
    // The object returned by validate() is assigned to request.user.
    async validate(accessToken: string,
                    refreshToken: string,
                    profile: Profile,
    ){
      const {id, name, emails} = profile;
      
      return {
        googleId: id,
        email: emails?.[0]?.value,
        firstName: name?.givenName,
        lastName: name?.familyName,
        emailVerified: emails?.[0]?.verified ?? false,
      };    
    }
}