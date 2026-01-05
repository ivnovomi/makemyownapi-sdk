/**
 * 
 */

import { Transport, RequestOptions } from "./types";

// Define the signature of the internal handler of the backend
export type InternalApiHandler = (req: {
    path: string;
    method: string;
    body?: any;
    headers?: Record<string, string>;
    query?: Record<string, any>;
}) => Promise<any>;

export class LocalTransport implements Transport {
    private accessToken: string | null = null;

    constructor(private handler: InternalApiHandler) {}

    setAccessToken(token: string | null): void {
        this.accessToken = token;
    }

    async request<T>(options: RequestOptions): Promise<T> {
        // We inject the token into headers if it exists
        const headers = { ...options.headers };
        if (this.accessToken) {
            headers['X-User-Token'] = this.accessToken;
        }

        // Transform RequestOptions to the format that the Internal Handler
        // Requires
        const response = await this.handler({
            path: options.path,
            method: options.method,
            body: options.body,
            headers: headers,
            query: options.params
        });

        // Clone the response to avoid accidental mutations by shared ref.
        // (Simulate the behaviour of serialization/deserialization of the network)
        return JSON.parse(JSON.stringify(response));
    }
}