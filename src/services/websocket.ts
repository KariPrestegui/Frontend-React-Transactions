
const WS_BASE_URL: string =
    import.meta.env.VITE_WS_URL ||
    `ws://${window.location.hostname}:8000`;

export interface WsMessage {
    event: string;
    transaction_id: string;
    status: string;
    [key: string]: unknown;
}

type OnMessageCallback = (message: WsMessage) => void;
type OnStatusCallback = (status: string) => void;

export interface WsConnection {
    close: () => void;
}


export function connectWebSocket(onMessage: OnMessageCallback, onStatus: OnStatusCallback): WsConnection {
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined = undefined;
    let intentionalClose = false;
    const RECONNECT_DELAY = 3000;

    function connect() {
        const url = `${WS_BASE_URL}/transactions/stream`;
        console.log('[WS] Connecting to', url);

        socket = new WebSocket(url);

        socket.onopen = () => {
            console.log('[WS] Connected');
            onStatus?.('connected');
        };

        socket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                console.log('[WS] Message received:', data);
                onMessage?.(data);
            } catch (err) {
                console.warn('[WS] Failed to parse message:', event.data);
            }
        };

        socket.onclose = (event) => {
            console.log('[WS] Disconnected', event.code, event.reason);
            onStatus?.('disconnected');

            if (!intentionalClose) {
                reconnectTimer = setTimeout(() => {
                    console.log('[WS] Reconnecting …');
                    connect();
                }, RECONNECT_DELAY);
            }
        };

        socket.onerror = (error) => {
            console.error('[WS] Error:', error);
        };
    }

    connect();

    return {
        close() {
            intentionalClose = true;
            clearTimeout(reconnectTimer);
            socket?.close();
        },
    };
}
