// src/auth/index.ts

import { Transport } from '../transport/types'; // Asegúrate de haber creado esto antes
import {
    AuthResponse, // Corregido typo AuthRespose -> AuthResponse
    AuthConfig,
    SignInOptions,
    SignUpOptions,
    Session,
    User,
    AuthError
} from './types';

export class Auth {
    private transport: Transport;
    private authConfig: AuthConfig;
    private currentSession: Session | null = null;

    private initializationPromise: Promise<void>;

    constructor(transport: Transport, authConfig: AuthConfig = {}) {
        this.transport = transport;
        this.authConfig = {
            autoPersistSession: true,
            storageKey: 'makemyownapi:session',
            ...authConfig
        };

        this.initializationPromise = this.recoverSession();
    }

    /**
     * Wait for the initial session loaded in from local storage.
     */
    async getSession(): Promise<Session | null> {
        await this.initializationPromise;
        return this.currentSession;
    }

    async signUp(options: SignUpOptions): Promise<AuthResponse> {
        // Usamos nuestro helper interno 'request' que ahora delega al transporte
        const data = await this.request<AuthResponse>('/auth/sign-up', 'POST', options);
        this.setSession(data.session);
        return data;
    }

    async signIn(options: SignInOptions): Promise<AuthResponse> {
        const data = await this.request<AuthResponse>('/auth/sign-in', 'POST', options);
        this.setSession(data.session);
        return data;
    }

    async signOut(): Promise<void> {
        if (this.currentSession) {
            try {
                await this.request('/auth/sign-out', 'POST');
            } catch (e) {
                console.warn('Error signing out from the server: ', e);
            }
        }
        this.clearSession();
    }

    get user(): User | null {
        return this.currentSession?.user ?? null;
    }

    get token(): string | null {
        return this.currentSession?.accessToken ?? null;
    }

    // --- PRIVATE HELPERS ---

    private setSession(session: Session) {
        this.currentSession = session;
        // Update the transport with the new token so other modules (DB, Storage) can use it
        this.transport.setAccessToken(session.accessToken);

        if (this.authConfig.onSessionChange) {
            this.authConfig.onSessionChange(session);
        }

        if (this.authConfig.autoPersistSession && typeof localStorage !== 'undefined') {
            const storage = this.authConfig.storage || localStorage;
            try {
                // @ts-ignore
                storage.setItem(this.authConfig.storageKey!, JSON.stringify(session));
            } catch (e) {
                console.error('Failed to persist session', e);
            }
        }
    }

    private clearSession() {
        this.currentSession = null;
        if (this.authConfig.onSessionChange) {
            this.authConfig.onSessionChange(null);
        }

        if (this.authConfig.autoPersistSession && typeof localStorage !== 'undefined') {
            const storage = this.authConfig.storage || localStorage;
            try {
                // @ts-ignore
                storage.removeItem(this.authConfig.storageKey!);
            } catch (e) {}
        }
    }

    private async recoverSession() {
        if (!this.authConfig.autoPersistSession) return;
        
        // Detectar si hay localStorage (para SSR safe)
        const storage = this.authConfig.storage || (typeof localStorage !== 'undefined' ? localStorage : null);
        if (!storage) return;

        try {
            const possiblePromise = storage.getItem(this.authConfig.storageKey!);
            const json = possiblePromise instanceof Promise ? await possiblePromise : possiblePromise;
            
            if (json) {
                const session = JSON.parse(json) as Session;
                // Verificar expiración simple (en segundos)
                if (Date.now() > session.expiresIn * 1000) {
                     // Ha expirado
                     this.clearSession();
                     return;
                }
                
                this.currentSession = session;
                if (this.authConfig.onSessionChange) {
                    this.authConfig.onSessionChange(session);
                }
            }
        } catch (e) {
            console.warn('MakeMyOwnAPI: Failed to recover session', e);
            this.clearSession();
        }
    }

    /**
     * Método helper privado para centralizar llamadas al transporte
     */
    private async request<T>(path: string, method: string, body?: any): Promise<T> {
        const headers: Record<string, string> = {};

        // DELEGACIÓN AL TRANSPORTE (La magia de la arquitectura hexagonal)
        // El token de usuario ya se maneja internamente en el transporte via setAccessToken
        return this.transport.request<T>({
            path,
            method,
            body,
            headers
        });
    }
}