import { CekLpgClient } from '@/components/CekLpgClient';
import { getKdmpSettings } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const unitSettings = await getKdmpSettings();

  return <CekLpgClient initialUnit={unitSettings} />;
}
