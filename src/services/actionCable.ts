// ============================================================
// Action Cable (Rails WebSocket) Client
// ============================================================
import { API_CONFIG } from '../constants/config';
import type { Donation } from '../types';

type DonationCallback = (donation: Donation) => void;

class ActionCableClient {
  private ws: WebSocket | null = null;
  private subscriptions: Map<string, DonationCallback[]> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

  // ── Connect ─────────────────────────────────────────────
  connect(token?: string): void {
    if (this.ws?.readyState === WebSocket.OPEN) return;

    const url = token
      ? `${API_CONFIG.WS_URL}?token=${token}`
      : API_CONFIG.WS_URL;

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log('[ActionCable] Connected');
        this.reconnectAttempts = 0;

        // Subscribe to donations channel
        this.send({
          command: 'subscribe',
          identifier: JSON.stringify({ channel: 'DonationsChannel' }),
        });
      };

      this.ws.onmessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'ping') return; // heartbeat
          if (data.type === 'welcome') return;
          if (data.type === 'confirm_subscription') {
            console.log('[ActionCable] Subscribed to', data.identifier);
            return;
          }

          // Handle donation messages
          if (data.message?.type === 'new_donation') {
            const callbacks = this.subscriptions.get('donations') || [];
            callbacks.forEach((cb) => cb(data.message.donation));
          }
        } catch (err) {
          console.warn('[ActionCable] Parse error:', err);
        }
      };

      this.ws.onclose = () => {
        console.log('[ActionCable] Disconnected');
        this.attemptReconnect(token);
      };

      this.ws.onerror = (error: Event) => {
        console.warn('[ActionCable] Error:', error);
      };
    } catch (error) {
      console.warn('[ActionCable] Connection failed:', error);
      this.attemptReconnect(token);
    }
  }

  // ── Reconnect Logic ───────────────────────────────────────
  private attemptReconnect(token?: string): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.warn('[ActionCable] Max reconnect attempts reached');
      return;
    }

    const delay = Math.pow(2, this.reconnectAttempts) * 1000;
    this.reconnectAttempts++;

    console.log(`[ActionCable] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);

    this.reconnectTimeout = setTimeout(() => {
      this.connect(token);
    }, delay);
  }

  // ── Subscribe to Donations ────────────────────────────────
  onNewDonation(callback: DonationCallback): () => void {
    const existing = this.subscriptions.get('donations') || [];
    existing.push(callback);
    this.subscriptions.set('donations', existing);

    // Return unsubscribe function
    return () => {
      const callbacks = this.subscriptions.get('donations') || [];
      this.subscriptions.set(
        'donations',
        callbacks.filter((cb) => cb !== callback)
      );
    };
  }

  // ── Send Message ──────────────────────────────────────────
  private send(data: Record<string, unknown>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  // ── Disconnect ────────────────────────────────────────────
  disconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }
    this.ws?.close();
    this.ws = null;
    this.subscriptions.clear();
  }
}

export const actionCable = new ActionCableClient();
export default actionCable;
