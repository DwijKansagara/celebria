/**
 * @file recipients.ts
 * @description Centralized, reusable recipient configuration registry for Celebria.
 *
 * Architecture Note:
 * All recipient-specific display names, messages, flower preferences, and theme preferences
 * are decoupled from UI components. Components query `resolveRecipient(username)` dynamically.
 * Adding a new recipient in future phases simply requires appending an entry to the RECIPIENTS array.
 */

export type FlowerType = 'rose' | 'lily' | 'sunflower' | 'tulip' | 'orchid' | 'peony';
export type ThemePreference = 'system' | 'dark' | 'light';

export interface RecipientProfile {
  /**
   * Unique system identifier for platform tracking.
   */
  id: string;

  /**
   * The accepted username for entry verification (matched case-insensitively with whitespace trimmed).
   */
  username: string;

  /**
   * Recipient's display name shown in personalized headings.
   */
  displayName: string;

  /**
   * Personalized confirmation heading on successful entry.
   */
  welcomeHeadline: string;

  /**
   * Personalized confirmation body message.
   */
  confirmationMessage: string;

  /**
   * Narrative subtext for the upcoming experience.
   */
  subtext?: string;

  /**
   * Optional default flower preference.
   * If not specified, sensible application default or current user selection is used.
   */
  preferredFlower?: FlowerType;

  /**
   * Optional default theme setting.
   */
  preferredTheme?: ThemePreference;

  /**
   * Optional future asset references.
   */
  assets?: {
    avatarUrl?: string;
    ambientAudioUrl?: string;
  };
}

/**
 * Configured Recipient Registry
 *
 * Current scope: Kavya is the first configured recipient.
 * No confidential dates, passwords, or private information are stored here.
 */
export const RECIPIENTS: readonly RecipientProfile[] = [
  {
    id: 'rec_kavya_2026',
    username: 'kavya.jethva',
    displayName: 'Kavya',
    welcomeHeadline: 'Welcome, Kavya.',
    confirmationMessage: 'Your birthday surprise is coming soon.',
    subtext: 'Every petal, contour, and harmonic frequency of Celebria is being sculpted for your milestone celebration.',
    preferredFlower: 'orchid',
    preferredTheme: 'dark',
  },
] as const;

/**
 * Normalizes input usernames by stripping outer whitespace and converting to lowercase.
 */
export function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

/**
 * Resolves a recipient profile from the configured registry without exposing other entries.
 * Returns null if the username is unrecognized.
 */
export function resolveRecipient(input: string): RecipientProfile | null {
  const normalized = normalizeUsername(input);
  if (!normalized) return null;
  return RECIPIENTS.find((r) => r.username.toLowerCase() === normalized) ?? null;
}
