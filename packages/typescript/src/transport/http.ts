/**
 * 
 */

import { Transport, RequestOptions } from "./types";

export class HttpTransport implements Transport {
    private accessToken: string | null = null;

    constructor(
        private baseUrl: string,
        private apiKey: string,
        private timeout: number = 10000
    ) {}

    setAccessToken(token: string | null): void {
        this.accessToken = token;
    }

    async request<T>(options: RequestOptions): Promise<T> {
        const url = new URL(`${this.baseUrl}${options.path}`);

        if (options.params) {
            Object.entries(options.params).forEach(([k, v]) =>
                url.searchParams.append(k, String(v))
            )
        }

        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), this.timeout);

        // CONTENT-TYPE INTELIGENCE LOGIC
        const headers: Record<string, string> = {
            'Authorization': `Bearer ${this.apiKey}`,
            ...options.headers
        }

        if (this.accessToken) {
            headers['X-User-Token'] = this.accessToken;
        }

        let body = options.body

        // If its FormData, we let the browser handle the Content-Type (for the boundary)
        // If not, (and theres body), we asume JSON by default
        const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

        if (!isFormData && options.body) {
            headers['Content-Type'] = 'application/json';
            body = JSON.stringify(options.body);
        }

        // If its FormData, body is the FormData Object, we do not touch it


        try {
            const response = await fetch(url.toString(), {
                method: options.method,
                headers,
                body,
                signal: controller.signal
            });

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
            }

            // If its (204 No Content), return null
            if (response.status === 204) return null as unknown as T;

            return response.json();
        } finally {
            clearInterval(id);
        }
    }
}