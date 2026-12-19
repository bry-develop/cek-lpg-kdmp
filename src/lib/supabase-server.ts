import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UnitSettings } from '@/types/cek-nik';

const DEFAULT_INTERVAL_HARI = 0;
const DEFAULT_UNIT_NAME = 'KDMP Kolomayan Blitar';
const DEFAULT_UNIT_ADDRESS = 'Kolomayan, Kec. Wonodadi, Kab. Blitar, Jawa Timur';

function assertServerOnly() {
  if (typeof window !== 'undefined') {
    throw new Error('Modul supabase-server hanya boleh dijalankan di sisi server.');
  }
}

export function isSupabaseServerConfigured(): boolean {
  assertServerOnly();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';

  return (
    /^https?:\/\//i.test(url) &&
    Boolean(serviceKey) &&
    !url.includes('your-project-id') &&
    !url.includes('placeholder') &&
    !serviceKey.includes('your-service-role')
  );
}

/**
 * Membuat Supabase client sisi server menggunakan SUPABASE_SERVICE_ROLE_KEY.
 * Hanya digunakan untuk query SELECT (read-only).
 */
export function getSupabaseServerClient(): SupabaseClient {
  assertServerOnly();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    throw new Error('Variabel lingkungan Supabase server belum dikonfigurasi.');
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function getFallbackUnitSettings(): UnitSettings {
  return {
    namaUnit: DEFAULT_UNIT_NAME,
    alamatUnit: DEFAULT_UNIT_ADDRESS,
    adminWa: process.env.NEXT_PUBLIC_ADMIN_WA?.trim() || '',
    intervalHari: DEFAULT_INTERVAL_HARI,
    aktif: true,
  };
}

function parseValidInterval(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  const num = Number(raw);
  if (Number.isFinite(num) && num >= 0) {
    return Math.floor(num);
  }
  return null;
}

/**
 * Mengambil nilai interval_hari dari tabel pengaturan_kdmp khusus untuk wilayah_id tertentu.
 */
export async function getIntervalHariByWilayahId(
  supabase: SupabaseClient,
  wilayahId: string
): Promise<number | null> {
  assertServerOnly();
  const cleanId = wilayahId.trim();
  if (!cleanId) return null;

  const { data, error } = await supabase
    .from('pengaturan_kdmp')
    .select('interval_hari')
    .eq('wilayah_id', cleanId)
    .maybeSingle();

  if (error || !data) {
    if (error) {
      console.error('Error membaca interval_hari pengaturan_kdmp:', error.code || 'DB_ERROR');
    }
    return null;
  }

  return parseValidInterval((data as { interval_hari?: unknown }).interval_hari);
}

function normalizeUnitRow(
  row: Record<string, unknown>,
  pengaturanForWilayah: { intervalHari: number | null; managerKontak?: string } | undefined,
  fallbackWa: string
): UnitSettings {
  const intervalFromPengaturan = pengaturanForWilayah?.intervalHari ?? null;
  const intervalFromWilayah = parseValidInterval(row.interval_hari);
  const intervalHari =
    intervalFromPengaturan ?? intervalFromWilayah ?? DEFAULT_INTERVAL_HARI;

  const namaUnit =
    (typeof row.nama_kdmp === 'string' && row.nama_kdmp.trim()) ||
    (typeof row.nama_unit === 'string' && row.nama_unit.trim()) ||
    DEFAULT_UNIT_NAME;

  const alamatUnit =
    (typeof row.alamat === 'string' && row.alamat.trim()) ||
    DEFAULT_UNIT_ADDRESS;

  const adminWa =
    (typeof row.no_wa_admin === 'string' && row.no_wa_admin.trim()) ||
    pengaturanForWilayah?.managerKontak ||
    (typeof row.manager_kontak === 'string' && row.manager_kontak.trim()) ||
    fallbackWa;

  const kodeWilayah =
    typeof row.kode_wilayah === 'string' && row.kode_wilayah.trim()
      ? row.kode_wilayah.trim()
      : undefined;

  const tiktokUrl =
    typeof row.link_tiktok === 'string' && row.link_tiktok.trim()
      ? row.link_tiktok.trim()
      : undefined;

  const aktif = typeof row.aktif === 'boolean' ? row.aktif : true;
  const id = typeof row.id === 'string' ? row.id : undefined;

  return {
    id,
    kodeWilayah,
    namaUnit,
    alamatUnit,
    adminWa,
    tiktokUrl,
    intervalHari,
    aktif,
  };
}

/**
 * Mengambil daftar wilayah KDMP dari tabel wilayah_kdmp beserta interval_hari
 * masing-masing dari tabel pengaturan_kdmp yang dicocokkan berdasarkan wilayah_id.
 */
export async function getAllKdmpUnits(): Promise<UnitSettings[]> {
  assertServerOnly();
  const fallback = getFallbackUnitSettings();

  if (!isSupabaseServerConfigured()) {
    return [fallback];
  }

  try {
    const supabase = getSupabaseServerClient();

    const [{ data: wilayahRows, error: wilayahError }, { data: settingsRows }] =
      await Promise.all([
        supabase
          .from('wilayah_kdmp')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('pengaturan_kdmp')
          .select('wilayah_id, interval_hari, manager_kontak'),
      ]);

    const settingsByWilayah = new Map<
      string,
      { intervalHari: number | null; managerKontak?: string }
    >();

    if (Array.isArray(settingsRows)) {
      for (const sRow of settingsRows) {
        const record = sRow as Record<string, unknown>;
        const wid = typeof record.wilayah_id === 'string' ? record.wilayah_id.trim() : '';
        if (!wid) continue;

        settingsByWilayah.set(wid, {
          intervalHari: parseValidInterval(record.interval_hari),
          managerKontak:
            typeof record.manager_kontak === 'string' && record.manager_kontak.trim()
              ? record.manager_kontak.trim()
              : undefined,
        });
      }
    }

    if (!wilayahError && Array.isArray(wilayahRows) && wilayahRows.length > 0) {
      return wilayahRows.map((row) => {
        const record = row as Record<string, unknown>;
        const wid = typeof record.id === 'string' ? record.id.trim() : '';
        const matchedSettings = wid ? settingsByWilayah.get(wid) : undefined;
        return normalizeUnitRow(record, matchedSettings, fallback.adminWa);
      });
    }

    return [fallback];
  } catch {
    console.error('Unexpected error saat membaca daftar wilayah KDMP');
    return [fallback];
  }
}

/**
 * Mengambil pengaturan unit terpilih berdasarkan id atau kode_wilayah;
 * memastikan interval_hari dibaca dari pengaturan_kdmp dengan filter wilayah_id.
 */
export async function getKdmpSettings(identifier?: {
  id?: string;
  kodeWilayah?: string;
}): Promise<UnitSettings> {
  assertServerOnly();
  const units = await getAllKdmpUnits();

  let selected: UnitSettings | undefined;

  if (identifier?.id) {
    selected = units.find((u) => u.id === identifier.id);
  }

  if (!selected && identifier?.kodeWilayah) {
    const targetCode = identifier.kodeWilayah.trim().toLowerCase();
    selected = units.find(
      (u) => (u.kodeWilayah || '').toLowerCase() === targetCode
    );
  }

  const chosen =
    selected ||
    units.find((u) => u.aktif !== false) ||
    units[0] ||
    getFallbackUnitSettings();

  if (chosen.id && isSupabaseServerConfigured()) {
    const supabase = getSupabaseServerClient();
    const intervalByWilayah = await getIntervalHariByWilayahId(supabase, chosen.id);
    if (intervalByWilayah !== null) {
      return {
        ...chosen,
        intervalHari: intervalByWilayah,
      };
    }
  }

  return chosen;
}
