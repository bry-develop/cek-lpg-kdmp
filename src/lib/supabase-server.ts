import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UnitSettings } from '@/types/cek-nik';

const DEFAULT_INTERVAL_HARI = 7;
const DEFAULT_UNIT_NAME = 'KDMP Kolomayan Blitar';
const DEFAULT_UNIT_ADDRESS = 'Kolomayan, Kec. Wonodadi, Kab. Blitar, Jawa Timur';
const DEFAULT_MANAGER_NAME = 'Admin KDMP';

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
    Boolean(url) &&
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
    managerNama: DEFAULT_MANAGER_NAME,
    adminWa: process.env.NEXT_PUBLIC_ADMIN_WA?.trim() || '',
    intervalHari: DEFAULT_INTERVAL_HARI,
  };
}

/**
 * Mengambil identitas pangkalan, nomor WhatsApp Admin/Manager, dan interval_hari
 * secara read-only (SELECT) dari tabel pengaturan_kdmp.
 */
export async function getKdmpSettings(): Promise<UnitSettings> {
  assertServerOnly();
  const fallback = getFallbackUnitSettings();

  if (!isSupabaseServerConfigured()) {
    return fallback;
  }

  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from('pengaturan_kdmp')
      .select('nama_unit, alamat, manager_nama, manager_kontak, interval_hari')
      .limit(1)
      .maybeSingle();

    if (error) {
      // Fallback jika kolom interval_hari belum ada di skema lama
      if (
        error.code === '42703' ||
        error.code === 'PGRST204' ||
        error.message?.toLowerCase().includes('interval_hari')
      ) {
        const { data: legacyData } = await supabase
          .from('pengaturan_kdmp')
          .select('nama_unit, alamat, manager_nama, manager_kontak')
          .limit(1)
          .maybeSingle();

        if (legacyData) {
          return {
            namaUnit: legacyData.nama_unit?.trim() || fallback.namaUnit,
            alamatUnit: legacyData.alamat?.trim() || fallback.alamatUnit,
            managerNama: legacyData.manager_nama?.trim() || fallback.managerNama,
            adminWa: legacyData.manager_kontak?.trim() || fallback.adminWa,
            intervalHari: DEFAULT_INTERVAL_HARI,
          };
        }
      }

      console.error('Gagal membaca pengaturan_kdmp:', error.message);
      return fallback;
    }

    if (!data) {
      return fallback;
    }

    const rawInterval = Number(data.interval_hari);
    const intervalHari =
      Number.isFinite(rawInterval) && rawInterval >= 0
        ? Math.floor(rawInterval)
        : DEFAULT_INTERVAL_HARI;

    return {
      namaUnit: data.nama_unit?.trim() || fallback.namaUnit,
      alamatUnit: data.alamat?.trim() || fallback.alamatUnit,
      managerNama: data.manager_nama?.trim() || fallback.managerNama,
      adminWa: data.manager_kontak?.trim() || fallback.adminWa,
      intervalHari,
    };
  } catch (err) {
    console.error('Unexpected error saat membaca pengaturan_kdmp:', err);
    return fallback;
  }
}
