/**
 * 
 */

import { Auth } from './auth'
import { AuthConfig } from './auth/types'
import { Database } from './database';
import { Realtime } from './realtime';
import { Storage } from './storage';
import { HttpTransport } from './transport/http';
import { Transport } from './transport/types';

import { RealtimeConfig } from './realtime/types';

export interface MakeConfig {
    /**
     * Your secret API key!
     * Get one at https://makemyownapi.com/dashboard
     */
    apiKey: string;

    /**
     * The base URL for the API.
     * Defaults to 'https://api.makemyownapi.com/'
     */
    baseUrl?: string;

    /**
     * Request timeout in milliseconds.
     * Default: 10000 (10 Seconds)
     */
    timeout?: number

    /**
     * Configuration for the Authentication module.
     */
    auth?: AuthConfig

    /**
     * Configuration for the Realtime module.
     */
    realtime?: RealtimeConfig

    /**
     * Custom transport adapter.
     * Use this to bypass HTTP calls when running server-side
     * or for mocking in tests.
     */
    transport?: Transport;
}

/**
 * The main entry point for the MakeYourOwnAPI SDK.
 */
export class Make {
    private config: Required<MakeConfig>;

    // Internal transport reference
    private transport: Transport;

    // Public Modules
    public readonly auth: Auth;
    public readonly database: Database;
    public readonly storage: Storage;
    public readonly realtime: Realtime;

    constructor(config: MakeConfig) {
        if (!config.apiKey) {
            throw new Error("MakeyMyOwnAPI Error: 'apiKey' is required.");
        }

        const baseUrl = config.baseUrl || 'https://api.makemyownapi.com';
        const timeout = config.timeout || 10000

        // We normlaice the config
        this.config = {
            apiKey: config.apiKey,
            baseUrl,
            timeout,
            transport: config.transport || new HttpTransport(baseUrl, config.apiKey, timeout),
            auth: config.auth || {},
            realtime: config.realtime || {}
        }

        this.transport = this.config.transport;

        // We initialize the modules
        // We pass 'this.config' (that has the defaults already) and the specific AuthConfig
        this.auth = new Auth(this.transport, this.config.auth);
        this.database = new Database(this.transport);
        this.storage = new Storage(this.transport);
        this.realtime = new Realtime(this.config.baseUrl, this.auth, this.config.realtime);
    }

    public getConfig() {
        return { ...this.config };
    }
}

// Export the types for the user to see
export * from './auth/types';
export * from './transport/types'
export * from './database/types'
export * from './realtime/types'
export * as orm from './orm';