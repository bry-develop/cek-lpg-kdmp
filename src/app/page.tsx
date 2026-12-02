import { CekLpgClient } from '@/components/CekLpgClient';
import { getKdmpSettings } from '@/lib/supabase-server';
import { DEFAULT_DEV_WA } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function getSafeTikTokUrl(): string {
  const raw = process.env.NEXT_PUBLIC_TIKTOK_URL?.trim();
  if (!raw) return 'https://www.tiktok.com/@kdmpkolomayan?_r=1&_t=ZS-9BtPcQh3R1I';
  if (/^https?:\/\//i.test(raw)) return raw;
  return 'https://www.tiktok.com/@kdmpkolomayan?_r=1&_t=ZS-9BtPcQh3R1I';
}

function generateFourDigitCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export default async function HomePage() {
  const unitSettings = await getKdmpSettings();
  const tiktokUrl = getSafeTikTokUrl();
  const devWa = process.env.NEXT_PUBLIC_DEV_WA?.trim() || DEFAULT_DEV_WA;
  const initialVerificationCode = generateFourDigitCode();

  return (
    <CekLpgClient
      initialUnit={unitSettings}
      tiktokUrl={tiktokUrl}
      devWa={devWa}
      initialVerificationCode={initialVerificationCode}
    />
  );
}
