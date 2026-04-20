/**
 * Pusher Client Singleton (READ-ONLY pentru clienți)
 * Include logică de "Soft Unsubscribe" pentru a preveni flicker-ul din React Strict Mode
 */
import Pusher, { PresenceChannel } from 'pusher-js';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

const PUSHER_CONFIG = {
  key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "eu",
  authEndpoint: `${API_BASE_URL}/api/realtime/pusher/auth/public/`,
  forceTLS: true,
};

class PusherClientManager {
  private static instance: PusherClientManager;
  private pusher: Pusher | null = null;
  
  // Timer pentru a gestiona deconectarea întârziată
  private unsubscribeTimers: Record<string, NodeJS.Timeout> = {};

  private constructor() {}

  public static getInstance(): PusherClientManager {
    if (!PusherClientManager.instance) {
      PusherClientManager.instance = new PusherClientManager();
    }
    return PusherClientManager.instance;
  }

  public initialize(): Pusher {
    if (this.pusher) return this.pusher;

    this.pusher = new Pusher(PUSHER_CONFIG.key, {
      cluster: PUSHER_CONFIG.cluster,
      authEndpoint: PUSHER_CONFIG.authEndpoint,
      forceTLS: PUSHER_CONFIG.forceTLS,
    });

    return this.pusher;
  }

  /**
   * ✅ SUBSCRIBE INTELIGENT
   * Anulează orice deconectare programată și se asigură că suntem conectați
   */
  public subscribeToVendor(slug: string): void {
    if (!this.pusher) this.initialize();

    const channelName = `presence-vendor-${slug}`;

    // 1. Dacă exista o cerere de deconectare în așteptare, o anulăm!
    if (this.unsubscribeTimers[channelName]) {
      clearTimeout(this.unsubscribeTimers[channelName]);
      delete this.unsubscribeTimers[channelName];
      return; 
    }

    // 2. Dacă suntem deja abonați, ieșim
    if (this.pusher?.channel(channelName)) {
      return;
    }

    // 3. Abonare nouă
    this.pusher!.subscribe(channelName);
  }

  /**
   * ✅ UNSUBSCRIBE CU ÎNTÂRZIERE (Delay 2 secunde)
   * Nu închide imediat conexiunea, așteaptă să vadă dacă userul chiar a plecat
   */
  public unsubscribeFromVendor(slug: string): void {
    const channelName = `presence-vendor-${slug}`;
    
    // Curățăm orice timer existent ca să nu avem duplicate
    if (this.unsubscribeTimers[channelName]) {
      clearTimeout(this.unsubscribeTimers[channelName]);
    }

    // Setăm un timer de 2 secunde
    this.unsubscribeTimers[channelName] = setTimeout(() => {
      if (this.pusher?.channel(channelName)) {
        this.pusher.unsubscribe(channelName);
      }
      delete this.unsubscribeTimers[channelName];
    }, 2000); // 2000ms delay
  }

  // --- Metodele existente pentru Global Lawyers Presence ---
  private lawyersPresenceChannel: PresenceChannel | null = null;

  public subscribeToLawyersPresence(callbacks: any): PresenceChannel | null {
    if (!this.pusher) this.initialize();
    
    if (this.lawyersPresenceChannel) return this.lawyersPresenceChannel;

    this.lawyersPresenceChannel = this.pusher!.subscribe('presence-lawyers-online') as PresenceChannel;
    
    this.lawyersPresenceChannel.bind('pusher:subscription_succeeded', (data: any) => callbacks.onMembersUpdated?.(data.members));
    this.lawyersPresenceChannel.bind('pusher:member_added', callbacks.onMemberAdded);
    this.lawyersPresenceChannel.bind('pusher:member_removed', callbacks.onMemberRemoved);

    return this.lawyersPresenceChannel;
  }

  public unsubscribe() {
    if (this.lawyersPresenceChannel) {
      this.lawyersPresenceChannel.unbind_all();
      this.pusher?.unsubscribe('presence-lawyers-online');
      this.lawyersPresenceChannel = null;
    }
  }

  public isLawyerOnline(lawyerId: string): boolean {
    if (!this.lawyersPresenceChannel) return false;
    const members = (this.lawyersPresenceChannel as any).members?.members || {};
    return lawyerId in members;
  }

  public disconnect() {
    if (this.pusher) {
      this.pusher.disconnect();
      this.pusher = null;
    }
  }
}

export const pusherClient = PusherClientManager.getInstance();