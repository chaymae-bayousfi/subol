
import { Injectable, ExecutionContext } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

@Injectable()
export class GoogleAuthGuard extends AuthGuard("google") {
    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();

        try {
            return (await super.canActivate(context)) as boolean;
        } catch (error) {
            const frontendUrl = process.env.FRONTEND_URL;

            if (!frontendUrl) {
                throw error;
            }

            response.redirect(
                `${frontendUrl}/login?error=google_auth_failed`
            );

            // The redirect is already sent, so allow the controller
            // to execute without processing authentication again.
            return true;
        }
    }
}
