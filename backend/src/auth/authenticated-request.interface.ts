import type { Request } from "express";

export interface AuthenticatedRequest extends Request {
    user: {
        id: string;
    };
}

export interface GoogleProfile {
    googleId: string,
    email: string,
    firstName: string,
    lastName: string,
    emailVerified: boolean,
}