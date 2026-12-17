import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UnitSettings } from '@/types/cek-nik';

const DEFAULT_INTERVAL_HARI = 7;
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

function normalizeUnitRow(
  row: Record<string, unknown>,
  fallbackInterval: number,
  fallbackWa: string
): UnitSettings {
  const rawInterval = Number(row.interval_hari);
  const intervalHari =
    Number.isFinite(rawInterval) && rawInterval >= 0
      ? Math.floor(rawInterval)
      : fallbackInterval;

  const namaUnit =
    (typeof row.nama_kdmp === 'string' && row.nama_kdmp.trim()) ||
    (typeof row.nama_unit === 'string' && row.nama_unit.trim()) ||
    DEFAULT_UNIT_NAME;

  const alamatUnit =
    (typeof row.alamat === 'string' && row.alamat.trim()) ||
    DEFAULT_UNIT_ADDRESS;

  const adminWa =
    (typeof row.no_wa_admin === 'string' && row.no_wa_admin.trim()) ||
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
 * Mengambil daftar wilayah KDMP dari tabel wilayah_kdmp (fallback ke pengaturan_kdmp jika perlu).
 */
export async function getAllKdmpUnits(): Promise<UnitSettings[]> {
  assertServerOnly();
  const fallback = getFallbackUnitSettings();

  if (!isSupabaseServerConfigured()) {
    return [fallback];
  }

  try {
    const supabase = getSupabaseServerClient();

    let intervalFromPengaturan = DEFAULT_INTERVAL_HARI;
    let waFromPengaturan = fallback.adminWa;

    const { data: settingsRow } = await supabase
      .from('pengaturan_kdmp')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (settingsRow) {
      const parsedInterval = Number(settingsRow.interval_hari);
      if (Number.isFinite(parsedInterval) && parsedInterval >= 0) {
        intervalFromPengaturan = Math.floor(parsedInterval);
      }
      if (
        typeof settingsRow.manager_kontak === 'string' &&
        settingsRow.manager_kontak.trim()
      ) {
        waFromPengaturan = settingsRow.manager_kontak.trim();
      }
    }

    const { data: wilayahRows, error: wilayahError } = await supabase
      .from('wilayah_kdmp')
      .select('*')
      .order('created_at', { ascending: false });

    if (!wilayahError && Array.isArray(wilayahRows) && wilayahRows.length > 0) {
      return wilayahRows.map((row) =>
        normalizeUnitRow(
          row as Record<string, unknown>,
          intervalFromPengaturan,
          waFromPengaturan
        )
      );
    }

    if (settingsRow) {
      return [
        normalizeUnitRow(
          settingsRow as Record<string, unknown>,
          intervalFromPengaturan,
          waFromPengaturan
        ),
      ];
    }

    return [fallback];
  } catch {
    console.error('Unexpected error saat membaca daftar wilayah KDMP');
    return [fallback];
  }
}

/**
 * Mengambil pengaturan unit terpilih berdasarkan id atau kode_wilayah;
 * jika tidak ditentukan, memilih wilayah aktif pertama.
 */
export async function getKdmpSettings(identifier?: {
  id?: string;
  kodeWilayah?: string;
}): Promise<UnitSettings> {
  assertServerOnly();
  const units = await getAllKdmpUnits();

  if (identifier?.id) {
    const byId = units.find((u) => u.id === identifier.id);
    if (byId) return byId;
  }

  if (identifier?.kodeWilayah) {
    const targetCode = identifier.kodeWilayah.trim().toLowerCase();
    const byCode = units.find(
      (u) => (u.kodeWilayah || '').toLowerCase() === targetCode
    );
    if (byCode) return byCode;
  }

  const activeUnit = units.find((u) => u.aktif !== false);
  return activeUnit || units[0] || getFallbackUnitSettings();
}