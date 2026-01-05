
export interface RealtimeConfig {
    /**
     * Auto connect on initialization?
     * Default: true
     */
    autoConnect?: boolean;

    /**
     * Path to the realtime endpoint
     * Default: '/realtime'
     */
    path?: string;

    /**
     * Reconnection attempts
     * Default: 5
     */
    reconnectAttempts?: number;
}

export type RealtimeCallback = (data: any) => void;

export interface RealtimeMessage {
    type: 'event' | 'response' | 'error';
    channel?: string;
    event?: string;
    payload?: any;
}
