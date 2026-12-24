// Realtime presence (online/offline) over native WebSocket.
// Same interface the app already uses (auth, connect, on, disconnect),
// replacing the old socket.io server. Events from the backend:
//   user:allUsers     -> [{ userId, role, name }]
//   user:connected    -> { userId, role, name }
//   user:disconnected -> { userId, role, name }
const WS_URL = 'wss://cella-admin-api.sharabasy.workers.dev/api/presence/ws';

const handlers = {};
let ws = null;
let reconnectTimer = null;
let manuallyClosed = false;

const socket = {
  auth: {},
  connected: false,

  on(event, handler) {
    handlers[event] = handler;
  },

  off(event) {
    delete handlers[event];
  },

  emit() {},

  connect() {
    manuallyClosed = false;
    const token = socket.auth?.token || localStorage.getItem('Access Token');
    if (!token) return;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;

    ws = new WebSocket(`${WS_URL}?token=${encodeURIComponent(token)}`);

    ws.onopen = () => {
      socket.connected = true;
    };

    ws.onmessage = (message) => {
      if (message.data === 'pong') return;
      try {
        const { event, data } = JSON.parse(message.data);
        if (handlers[event]) handlers[event](data);
      } catch (e) {
        // ignore malformed frames
      }
    };

    ws.onclose = () => {
      socket.connected = false;
      ws = null;
      if (!manuallyClosed) {
        // Access token may have been refreshed meanwhile; read the latest.
        reconnectTimer = setTimeout(() => socket.connect(), 3000);
      }
    };

    ws.onerror = () => {
      try { ws.close(); } catch (e) {}
    };
  },

  disconnect() {
    manuallyClosed = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (ws) ws.close();
    ws = null;
    socket.connected = false;
  },
};

export default socket;
