import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { evaluatePurchaseSchedule } from '@/lib/schedule';
import {
  getIntervalHariByWilayahId,
  getKdmpSettings,
  getSupabaseServerClient,
  isSupabaseServerConfigured,
} from '@/lib/supabase-server';
import { KategoriWarga } from '@/types/cek-nik';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const SAFE_API_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'X-Content-Type-Options': 'nosniff',
};

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(clientIp);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Terlalu banyak permintaan pengecekan. Silakan tunggu ${rateLimit.resetInSeconds} detik dan coba kembali.`,
        },
        {
          status: 429,
          headers: {
            ...SAFE_API_HEADERS,
            'Retry-After': String(rateLimit.resetInSeconds),
            'X-RateLimit-Limit': String(rateLimit.limit),
            'X-RateLimit-Remaining': '0',
          },
        }
      );
    }

    const contentType = request.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      return NextResponse.json(
        {
          success: false,
          message: 'Format permintaan harus berupa JSON.',
        },
        { status: 415, headers: SAFE_API_HEADERS }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: 'Format permintaan tidak valid.',
        },
        { status: 400, headers: SAFE_API_HEADERS }
      );
    }

    const parsedBody =
      typeof body === 'object' && body !== null
        ? (body as { nik?: unknown; kodeWilayah?: unknown; wilayahId?: unknown })
        : {};

    const rawNik = parsedBody.nik;
    if (typeof rawNik !== 'string' || !/^\d{16}$/.test(rawNik)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Nomor NIK harus berupa tepat 16 digit angka.',
        },
        { status: 400, headers: SAFE_API_HEADERS }
      );
    }

    const nik = rawNik;
    const kodeWilayah =
      typeof parsedBody.kodeWilayah === 'string'
        ? parsedBody.kodeWilayah.trim()
        : undefined;
    const wilayahId =
      typeof parsedBody.wilayahId === 'string'
        ? parsedBody.wilayahId.trim()
        : undefined;

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Layanan pengecekan sedang tidak tersedia. Silakan coba beberapa saat lagi.',
        },
        { status: 503, headers: SAFE_API_HEADERS }
      );
    }

    const unitSettings = await getKdmpSettings({
      id: wilayahId,
      kodeWilayah,
    });

    if (unitSettings.aktif === false) {
      return NextResponse.json(
        {
          success: false,
          message: `Wilayah ${unitSettings.namaUnit} sedang nonaktif. Silakan pilih daerah KDMP aktif atau hubungi administrator.`,
          unit: unitSettings,
        },
        { status: 403, headers: SAFE_API_HEADERS }
      );
    }

    const supabase = getSupabaseServerClient();

    let targetWilayahId = unitSettings.id;

    if (!targetWilayahId) {
      const { data: wilayahMatch } = await supabase
        .from('wilayah_kdmp')
        .select('id')
        .ilike('nama_kdmp', `%${unitSettings.namaUnit}%`)
        .limit(1)
        .maybeSingle();

      if (wilayahMatch?.id) {
        targetWilayahId = String(wilayahMatch.id);
      }
    }

    let resolvedIntervalHari = unitSettings.intervalHari;
    if (targetWilayahId) {
      const intervalFromDb = await getIntervalHariByWilayahId(
        supabase,
        targetWilayahId
      );
      if (intervalFromDb !== null) {
        resolvedIntervalHari = intervalFromDb;
      }
    }
    const resolvedUnitSettings = {
      ...unitSettings,
      id: targetWilayahId || unitSettings.id,
      intervalHari: resolvedIntervalHari,
    };

    let wargaRow: {
      nik: string;
      nama: string;
      kategori: KategoriWarga;
      wilayah_id?: string | null;
    } | null = null;

    let terdaftarDiDaerahLain: string | null = null;

    if (targetWilayahId) {
      const byWilayahId = await supabase
        .from('warga')
        .select('nik, nama, kategori, wilayah_id')
        .eq('nik', nik)
        .eq('wilayah_id', targetWilayahId)
        .maybeSingle();

      if (byWilayahId.error) {
        console.error('Error query warga by wilayah_id:', byWilayahId.error);
        return NextResponse.json(
          {
            success: false,
            message:
              'Terjadi gangguan sementara pada sistem. Silakan coba beberapa saat lagi.',
          },
          { status: 500, headers: SAFE_API_HEADERS }
        );
      }

      wargaRow =
        (byWilayahId.data as {
          nik: string;
          nama: string;
          kategori: KategoriWarga;
          wilayah_id?: string | null;
        } | null) ?? null;
    }

    if (!wargaRow) {
      const anyRegionRow = await supabase
        .from('warga')
        .select('nik, nama, kategori, wilayah_id')
        .eq('nik', nik)
        .limit(1)
        .maybeSingle();

      if (anyRegionRow.error) {
        console.error('Error query warga by nik:', anyRegionRow.error);
        return NextResponse.json(
          {
            success: false,
            message:
              'Terjadi gangguan sementara pada sistem. Silakan coba beberapa saat lagi.',
          },
          { status: 500, headers: SAFE_API_HEADERS }
        );
      }

      if (anyRegionRow.data) {
        const foundOther = anyRegionRow.data as {
          nik: string;
          nama: string;
          kategori: KategoriWarga;
          wilayah_id?: string | null;
        };

        wargaRow = foundOther;

        if (foundOther.wilayah_id && foundOther.wilayah_id !== targetWilayahId) {
          const { data: asalWilayah } = await supabase
            .from('wilayah_kdmp')
            .select('*')
            .eq('id', foundOther.wilayah_id)
            .maybeSingle();

          const recordAsal = asalWilayah as Record<string, unknown> | null;
          const namaAsal =
            (typeof recordAsal?.nama_kdmp === 'string' && recordAsal.nama_kdmp.trim()) ||
            (typeof recordAsal?.nama === 'string' && recordAsal.nama.trim()) ||
            (typeof recordAsal?.nama_wilayah === 'string' && recordAsal.nama_wilayah.trim()) ||
            null;

          terdaftarDiDaerahLain = namaAsal || 'KDMP wilayah lain';
        }
      }
    }

    let lastTransactionWaktu: string | null = null;

    if (wargaRow) {
      const { data: txRow, error: txError } = await supabase
        .from('transaksi_lpg')
        .select('waktu_transaksi')
        .eq('nik', nik)
        .eq('status', 'Sah')
        .order('waktu_transaksi', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (txError) {
        console.error('Error query transaksi_lpg:', txError.code || 'DB_ERROR');
        return NextResponse.json(
          {
            success: false,
            message:
              'Terjadi gangguan sementara pada sistem. Silakan coba beberapa saat lagi.',
          },
          { status: 500, headers: SAFE_API_HEADERS }
        );
      }

      lastTransactionWaktu = txRow?.waktu_transaksi ?? null;
    }

    const result = evaluatePurchaseSchedule({
      nik,
      warga: wargaRow
        ? {
          nama: wargaRow.nama,
          kategori: wargaRow.kategori,
        }
        : null,
      lastTransactionWaktu,
      intervalHari: resolvedUnitSettings.intervalHari,
    });

    const responseMessage = terdaftarDiDaerahLain
      ? `Anda terdaftar di ${terdaftarDiDaerahLain}. Pilih ${terdaftarDiDaerahLain} pada daftar daerah untuk melihat jadwal yang sesuai.`
      : undefined;

    return NextResponse.json(
      {
        success: true,
        ...(responseMessage ? { message: responseMessage } : {}),
        data: result,
        unit: resolvedUnitSettings,
      },
      {
        status: 200,
        headers: {
          ...SAFE_API_HEADERS,
          'X-RateLimit-Limit': String(rateLimit.limit),
          'X-RateLimit-Remaining': String(rateLimit.remaining),
        },
      }
    );
  } catch {
    console.error('Unexpected error on POST /api/cek-nik');
    return NextResponse.json(
      {
        success: false,
        message: 'Terjadi kesalahan pada server. Silakan coba kembali.',
      },
      { status: 500, headers: SAFE_API_HEADERS }
    );
  }
}