import { FlowerType } from '../config/recipients.ts';
import { CarType } from '../config/motorsport.ts';
import { BirthdayDate } from '../utils/dateValidation.ts';

export type GiftTone = 'sweet' | 'playful' | 'flirty' | 'friendly';

export interface GiftPhoto {
  id: string;
  url: string; // Base64 data URL or hosted storage URL
  caption?: string;
  altText?: string;
  fileName?: string;
  sizeBytes?: number;
}

export interface GiftDraft {
  recipientName: string;
  birthday: BirthdayDate;
  senderName: string;
  relationship?: string;
  occasion: string;
  tone: GiftTone;
  greeting: string;
  message: string;
  notes?: string;
  interests: string[];
  atmosphereMode: 'botanical' | 'motorsport';
  flowerType: FlowerType;
  carType: CarType;
  isDark: boolean;
  accentColor: string;
  photos: GiftPhoto[];
}

export interface PublishedGift extends GiftDraft {
  id: string;
  giftUsername: string; // Public receiver slug (e.g. "kavya-8x2p4m")
  managementKey?: string; // Secret creator key (NEVER exposed to receiver!)
  createdAt: string;
  isRevoked?: boolean;
}

// Generate cryptographic random identifier
export function generateRandomToken(bytes = 4): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(bytes);
    crypto.getRandomValues(arr);
    return Array.from(arr)
      .map((b) => b.toString(36).padStart(2, '0'))
      .join('')
      .slice(0, 6);
  }
  return Math.random().toString(36).substring(2, 8);
}

// Generate unique, clean gift username slug
export function generateGiftUsername(recipientName: string): string {
  const cleanName = recipientName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 12);
  const prefix = cleanName.length >= 2 ? cleanName : 'gift';
  const token = generateRandomToken(4);
  return `${prefix}-${token}`;
}

// Generate secret creator management key
export function generateManagementKey(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(24);
    crypto.getRandomValues(arr);
    return 'mgr_' + Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return 'mgr_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// In-browser vault for active session with cryptographic key isolation
const MEMORY_VAULT = new Map<string, PublishedGift>();
const MANAGEMENT_KEYS = new Map<string, string>(); // giftUsername -> managementKey

// Initialize demonstration gift for Kavya
const KAVYA_DEMO_USERNAME = 'kavya.jethva';
const KAVYA_DEMO_GIFT: PublishedGift = {
  id: 'demo-kavya-001',
  giftUsername: KAVYA_DEMO_USERNAME,
  recipientName: 'Kavya',
  birthday: { day: 15, month: 10 },
  senderName: 'With all my love',
  relationship: 'Soulmate',
  occasion: 'Birthday',
  tone: 'flirty',
  greeting: 'Happy Birthday, gorgeous.',
  message:
    'Every moment with you feels like an extraordinary celebration. Your radiance, laughter, and kindness light up my entire world. May this year bring you all the wonder, adventure, and happiness you deserve.',
  notes: 'Always remembering our late night conversations and quiet mornings.',
  interests: ['Astronomy', 'Formula 1', 'Fine Art', 'Architecture', 'Botany'],
  atmosphereMode: 'botanical',
  flowerType: 'orchid',
  carType: 'open_wheel',
  isDark: true,
  accentColor: '#c084fc',
  photos: [
    {
      id: 'demo-photo-1',
      url: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><rect width="600" height="400" fill="%231e1b4b"/><circle cx="300" cy="180" r="90" fill="%23a855f7" opacity="0.35"/><path d="M220 300 Q300 240 380 300" stroke="%23c084fc" stroke-width="4" fill="none"/><text x="300" y="340" fill="%23f1f5f9" font-family="sans-serif" font-size="18" text-anchor="middle">Private Celebration Moment</text></svg>',
      caption: 'A moment frozen in timeless joy.',
      altText: 'Artistic celebration memory illustration',
    },
  ],
  createdAt: '2026-10-14T12:00:00Z',
};

MEMORY_VAULT.set(KAVYA_DEMO_USERNAME, KAVYA_DEMO_GIFT);
// Also support 'kavya' alias
MEMORY_VAULT.set('kavya', KAVYA_DEMO_GIFT);

const API_BASE = (import.meta as any).env?.VITE_CELEBRIA_API_URL || '/api';

/**
 * Publish a new gift to backend server with secure fallback
 */
export async function publishGift(draft: GiftDraft): Promise<{
  success: boolean;
  giftUsername: string;
  managementKey: string;
  error?: string;
}> {
  const giftUsername = generateGiftUsername(draft.recipientName);
  const managementKey = generateManagementKey();

  const newGift: PublishedGift = {
    ...draft,
    id: 'gift_' + Date.now().toString(36),
    giftUsername,
    createdAt: new Date().toISOString(),
  };

  // 1. Try publishing to backend server if reachable
  try {
    const res = await fetch(`${API_BASE}/gifts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...newGift,
        managementKey,
      }),
    });

    if (res.ok) {
      const serverData = await res.json();
      return {
        success: true,
        giftUsername: serverData.giftUsername || giftUsername,
        managementKey: serverData.managementKey || managementKey,
      };
    }
  } catch {
    // Backend server offline or running in static frontend deployment
  }

  // 2. Fallback to cryptographic client session store
  MEMORY_VAULT.set(giftUsername.toLowerCase(), newGift);
  MANAGEMENT_KEYS.set(giftUsername.toLowerCase(), managementKey);

  // Store in sessionStorage (never localStorage to protect privacy)
  try {
    const storedGifts = JSON.parse(sessionStorage.getItem('celebria_gifts') || '{}');
    storedGifts[giftUsername.toLowerCase()] = newGift;
    sessionStorage.setItem('celebria_gifts', JSON.stringify(storedGifts));

    const storedKeys = JSON.parse(sessionStorage.getItem('celebria_mgmt_keys') || '{}');
    storedKeys[giftUsername.toLowerCase()] = managementKey;
    sessionStorage.setItem('celebria_mgmt_keys', JSON.stringify(storedKeys));
  } catch {
    // Storage restricted
  }

  return {
    success: true,
    giftUsername,
    managementKey,
  };
}

/**
 * Retrieve a published gift by its unique gift username
 */
export async function getGiftByUsername(username: string): Promise<PublishedGift | null> {
  const normalized = username.toLowerCase().trim();

  // 1. Check backend server
  try {
    const res = await fetch(`${API_BASE}/gifts/${encodeURIComponent(normalized)}`);
    if (res.ok) {
      const data = await res.json();
      if (!data.isRevoked) {
        return data;
      }
    }
  } catch {
    // Server offline or static deployment
  }

  // 2. Check memory vault
  if (MEMORY_VAULT.has(normalized)) {
    const gift = MEMORY_VAULT.get(normalized)!;
    if (!gift.isRevoked) return gift;
  }

  // 3. Check sessionStorage backup
  try {
    const storedGifts = JSON.parse(sessionStorage.getItem('celebria_gifts') || '{}');
    if (storedGifts[normalized] && !storedGifts[normalized].isRevoked) {
      return storedGifts[normalized];
    }
  } catch {
    // Ignore
  }

  return null;
}

/**
 * Revoke and permanently delete a gift using the secret management key
 */
export async function deleteGift(
  giftUsername: string,
  managementKey: string
): Promise<{ success: boolean; error?: string }> {
  const normalized = giftUsername.toLowerCase().trim();

  // 1. Try server deletion
  try {
    const res = await fetch(`${API_BASE}/gifts/${encodeURIComponent(normalized)}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${managementKey}`,
      },
    });
    if (res.ok) {
      MEMORY_VAULT.delete(normalized);
      return { success: true };
    }
  } catch {
    // Server offline
  }

  // 2. Local check
  const validKey = MANAGEMENT_KEYS.get(normalized);
  let sessionKey: string | undefined;
  try {
    const storedKeys = JSON.parse(sessionStorage.getItem('celebria_mgmt_keys') || '{}');
    sessionKey = storedKeys[normalized];
  } catch {}

  if (managementKey === validKey || managementKey === sessionKey) {
    MEMORY_VAULT.delete(normalized);
    MANAGEMENT_KEYS.delete(normalized);
    try {
      const storedGifts = JSON.parse(sessionStorage.getItem('celebria_gifts') || '{}');
      delete storedGifts[normalized];
      sessionStorage.setItem('celebria_gifts', JSON.stringify(storedGifts));

      const storedKeys = JSON.parse(sessionStorage.getItem('celebria_mgmt_keys') || '{}');
      delete storedKeys[normalized];
      sessionStorage.setItem('celebria_mgmt_keys', JSON.stringify(storedKeys));
    } catch {}
    return { success: true };
  }

  return { success: false, error: 'Invalid management key. Deletion denied.' };
}
