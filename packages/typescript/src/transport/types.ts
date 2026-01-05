// src/transport

export interface RequestOptions {
    method: string;
    path: string;
    body?: any;
    headers?: Record<string, string>;
    params?: Record<string, string | number | boolean>
}

export interface Transport {
    request<T>(options: RequestOptions): Promise<T>;
    setAccessToken(token: string | null): void;
}