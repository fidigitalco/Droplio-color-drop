import { Linking, Platform } from 'react-native';

/**
 * Telegram support bot. The bot's username comes from EXPO_PUBLIC_TELEGRAM_BOT_USERNAME
 * (without "@", see .env.example); it is never written in code. Empty or not a valid
 * Telegram username = no support link, and the "Telegram support" button in Settings is hidden.
 */
const USERNAME = /^[A-Za-z][A-Za-z0-9_]{3,31}$/;

export function telegramSupportUrl(raw: string | undefined = process.env.EXPO_PUBLIC_TELEGRAM_BOT_USERNAME): string | null {
  const name = raw?.trim().replace(/^@/, '') ?? '';
  return USERNAME.test(name) ? `https://t.me/${name}?start=droplio` : null;
}

export const TELEGRAM_SUPPORT_URL = telegramSupportUrl();

/** Opens the support chat: a new browser tab on the web, Telegram (or the browser) on a phone. */
export async function openTelegramSupport(url: string | null = TELEGRAM_SUPPORT_URL): Promise<void> {
  if (!url) return;
  if (Platform.OS === 'web') {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  await Linking.openURL(url);
}
