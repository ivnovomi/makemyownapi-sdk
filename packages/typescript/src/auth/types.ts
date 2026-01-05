// src/auth/types.ts
// Here we define all the necesary types for the auth module
// Of the MakeMyOwn API SDK

export interface User {
    id: string;
    email: string;
    phone?: string;
    name?: string;
    picture?: string;
    emailVerified: boolean;
    phoneVeridied: boolean;
    createdAt: string;
    updatedAt: string;
    lastLoginAt?: string;
    status: 'active' | 'banned' | 'pending_verification';

    metadata?: Record<string, any>;
    
    // Protected data that only the admin can write
    appMetadata?: Record<string, any>;
}

export interface Session {
    accessToken: string;
    refreshToken: string; // To renew the token without having to login again
    expiresIn: number; // Seconds till expire
    tokenType: 'Bearer';
    user: User;
}

export type AuthProvider = 'google' | 'microsoft' | 'apple' | 'meta' | 'x-platform' | 'phone' | 'email';

export interface ProviderConfig {
    clientId: string;
    scopes?: string[];
    redirectUrl?: string;
    callbackUrl: URL;
    queryParams?: Record<string, string>;
}

export interface AuthConfig {
    autoPersistSession?: boolean;
    storageKey?: string;
    storage?: {
        getItem: (key: string) => string | null | Promise<string | null>;
        setItem: (key: string, value: string) => void | Promise<void>;
        removeItem: (key: string) => void | Promise<void>;
    }
    providers?: Partial<Record<AuthProvider, ProviderConfig>>;
    mfa?: {
        enabled: boolean;
        enforce?: boolean;
        methods: ('topt' | 'sms' | 'email')[];
    },
    secret?: string;

    onSessionChange?: (session: Session | null) => void;
}

// -- INPUTS (Request Payloads) --

export interface SignUpOptions {
    email: string;
    password?: string; // Optional if its passwordless
    phone?: string;
    metadata?: Record<string, any>;
    redirectTo?: string;
}

export interface SignInOptions {
    email?: string;
    password?: string;
    phone?: string;
    provider?: AuthProvider; // If its social login.
}

export interface ResetPasswordOptions {
    email?: string;
    redirectTo?: string;
}

// --- Errors ---

export type AuthErrorCode =
    | 'invalid_credentials'
    | 'user_not_found'
    | 'email_not_verified'
    | 'mfa_required'
    | 'rate_limit_exceeded'
    | 'provider_error'
    | 'network_error'

export interface AuthError extends Error {
    code: AuthErrorCode;
    status: number;
    details?: any;
}

// --- MultiFactorAuth ---

export interface MFAChallenge {
    ticket: string;
    method: 'totp' | 'sms' | 'email';
    qrCode?: string; // Just for TOTP (QR URL)
}

// This is the combined response we wait from the server
export interface AuthResponse {
    user: User;
    session: Session;
}