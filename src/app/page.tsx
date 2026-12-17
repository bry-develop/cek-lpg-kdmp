import { CekLpgClient } from '@/components/CekLpgClient';
import { getAllKdmpUnits, getFallbackUnitSettings } from '@/lib/supabase-server';
import { DEFAULT_DEV_WA } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function getSafeTikTokUrl(unitTikTok?: string): string {
  const fromUnit = unitTikTok?.trim();
  if (fromUnit && /^https?:\/\//i.test(fromUnit)) return fromUnit;

  const raw = process.env.NEXT_PUBLIC_TIKTOK_URL?.trim();
  if (!raw) return 'https://www.tiktok.com/@kdmpkolomayan?_r=1&_t=ZS-9BtPcQh3R1I';
  if (/^https?:\/\//i.test(raw)) return raw;
  return 'https://www.tiktok.com/@kdmpkolomayan?_r=1&_t=ZS-9BtPcQh3R1I';
}

function generateFourDigitCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export default async function HomePage() {
  const allUnits = await getAllKdmpUnits();
  const activeUnits = allUnits.filter((item) => item.aktif !== false);
  const kolomayanUnit = activeUnits.find(
    (item) =>
      item.namaUnit.toLowerCase().includes('kolomayan') ||
      (item.kodeWilayah || '').toLowerCase().includes('kolomayan')
  );
  const unitSettings =
    kolomayanUnit || activeUnits[0] || allUnits[0] || getFallbackUnitSettings();
  const tiktokUrl = getSafeTikTokUrl(unitSettings.tiktokUrl);
  const devWa = process.env.NEXT_PUBLIC_DEV_WA?.trim() || DEFAULT_DEV_WA;
  const initialVerificationCode = generateFourDigitCode();

  return (
    <CekLpgClient
      initialUnit={unitSettings}
      activeUnits={activeUnits.length > 0 ? activeUnits : [unitSettings]}
      tiktokUrl={tiktokUrl}
      devWa={devWa}
      initialVerificationCode={initialVerificationCode}
    />
  );
}