
import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';

export const OAUTH_STATE_COOKIE = 'oauth_state';

export const oauthStateCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/api/auth/google',
    maxAge: 5 * 60 * 1000,
};

type StoreCallback = (err: Error | null, state?: string) => void;

type VerifyCallback = (
    err: Error | null,
    ok: boolean,
    info?: { message: string },
) => void;

export class CookieStateStore {
    store(                                                                                                                                                                                                              
        req: Request,
        meta: unknown,
        callback: StoreCallback,
    ): void {
        try {
            const state = randomBytes(32).toString('hex');

            if (!req.res) {
                return callback(new Error('OAuth response unavailable'));
            }

            req.res.cookie(
                OAUTH_STATE_COOKIE,
                state,
                oauthStateCookieOptions,
            );

            callback(null, state);
        } catch (error) {
            callback(error as Error);
        }
    }

    verify(
        req: Request,
        providedState: string,
        meta: unknown,
        callback: VerifyCallback,
    ): void {
        const cookieState: string | undefined =
            req.cookies?.[OAUTH_STATE_COOKIE];

        if (req.res) {
            req.res.clearCookie(OAUTH_STATE_COOKIE, {
                httpOnly: oauthStateCookieOptions.httpOnly,
                secure: oauthStateCookieOptions.secure,
                sameSite: oauthStateCookieOptions.sameSite,
                path: oauthStateCookieOptions.path,
            });
        }

        if (!cookieState || !providedState) {
            return callback(null, false, {
                message: 'Missing OAuth state',
            });
        }

        const a = Buffer.from(cookieState);
        const b = Buffer.from(providedState);

        if (a.length !== b.length || !timingSafeEqual(a, b)) {
            return callback(null, false, {
                message: 'Invalid OAuth state',
            });
        }

        return callback(null, true);
    }
}
