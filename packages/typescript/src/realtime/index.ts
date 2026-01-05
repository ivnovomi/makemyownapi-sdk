
import { RealtimeConfig, RealtimeCallback, RealtimeMessage } from "./types";
import { Auth } from "../auth";

export class Realtime {
    private socket: WebSocket | null = null;
    private listeners: Map<string, Set<RealtimeCallback>> = new Map();
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private isConnected = false;
    private queue: string[] = []; // Message queue for when offline

    constructor(
        private baseUrl: string,
        private auth: Auth,
        private config: RealtimeConfig = {}
    ) {
        this.maxReconnectAttempts = config.reconnectAttempts || 5;
        if (config.autoConnect !== false) {
            this.connect();
        }
    }

    public connect() {
        if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
            return;
        }

        const protocol = this.baseUrl.startsWith('https') ? 'wss' : 'ws';
        const host = this.baseUrl.replace(/^https?:\/\//, '');
        const path = this.config.path || '/realtime';
        
        // We need to wait for the session to be ready to get the token
        this.auth.getSession().then((session) => {
            const token = session?.accessToken || '';
            const url = `${protocol}://${host}${path}?token=${token}`;
            
            this.socket = new WebSocket(url);

            this.socket.onopen = this.handleOpen.bind(this);
            this.socket.onmessage = this.handleMessage.bind(this);
            this.socket.onclose = this.handleClose.bind(this);
            this.socket.onerror = this.handleError.bind(this);
        });
    }

    public disconnect() {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
            this.isConnected = false;
        }
    }

    public subscribe(channel: string, callback: RealtimeCallback) {
        if (!this.listeners.has(channel)) {
            this.listeners.set(channel, new Set());
            // Tell the server we want to listen to this channel
            this.send({ type: 'subscribe', channel });
        }
        this.listeners.get(channel)?.add(callback);
    }

    public unsubscribe(channel: string, callback?: RealtimeCallback) {
        if (callback) {
            this.listeners.get(channel)?.delete(callback);
            if (this.listeners.get(channel)?.size === 0) {
                this.listeners.delete(channel);
                this.send({ type: 'unsubscribe', channel });
            }
        } else {
            this.listeners.delete(channel);
            this.send({ type: 'unsubscribe', channel });
        }
    }

    public emit(channel: string, event: string, payload: any) {
        this.send({
            type: 'event',
            channel,
            event,
            payload
        });
    }

    private send(message: any) {
        const payload = JSON.stringify(message);
        if (this.isConnected && this.socket) {
            this.socket.send(payload);
        } else {
            this.queue.push(payload);
        }
    }

    private handleOpen() {
        console.log('Realtime Connected! 🚀');
        this.isConnected = true;
        this.reconnectAttempts = 0;

        // Flush queue
        while (this.queue.length > 0) {
            const msg = this.queue.shift();
            if (msg) this.socket?.send(msg);
        }

        // Resubscribe to existing channels
        for (const channel of this.listeners.keys()) {
            this.send({ type: 'subscribe', channel });
        }
    }

    private handleMessage(event: MessageEvent) {
        try {
            const message: RealtimeMessage = JSON.parse(event.data);
            
            // Route message to listeners
            if (message.channel && this.listeners.has(message.channel)) {
                this.listeners.get(message.channel)?.forEach(cb => cb(message));
            }

        } catch (e) {
            console.warn('Failed to parse realtime message', event.data);
        }
    }

    private handleClose(event: CloseEvent) {
        this.isConnected = false;
        if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
            const timeout = Math.pow(2, this.reconnectAttempts) * 1000;
            setTimeout(() => {
                this.reconnectAttempts++;
                this.connect();
            }, timeout);
        }
    }

    private handleError(error: Event) {
        console.error('Realtime Error:', error);
    }
}
