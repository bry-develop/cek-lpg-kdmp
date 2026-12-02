import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { evaluatePurchaseSchedule } from '@/lib/schedule';
import {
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

/**
 * POST /api/cek-nik
 * Endpoint publik bersifat hanya baca (SELECT) untuk mengecek jadwal pembelian LPG 3 Kg berdasarkan NIK 16 digit.
 */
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

    const rawNik =
      typeof body === 'object' && body !== null && 'nik' in body
        ? (body as { nik?: unknown }).nik
        : undefined;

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

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        {
          success: false,
          message: 'Layanan pengecekan sedang tidak tersedia. Silakan coba beberapa saat lagi.',
        },
        { status: 503, headers: SAFE_API_HEADERS }
      );
    }

    const supabase = getSupabaseServerClient();

    // Pembacaan read-only (SELECT) hanya untuk kolom minimal yang diperlukan tampilan warga
    const [unitSettings, wargaQuery] = await Promise.all([
      getKdmpSettings(),
      supabase
        .from('warga')
        .select('nik, nama, kategori')
        .eq('nik', nik)
        .maybeSingle(),
    ]);

    if (wargaQuery.error) {
      console.error('Error query warga:', wargaQuery.error.code || 'DB_ERROR');
      return NextResponse.json(
        {
          success: false,
          message: 'Terjadi gangguan sementara pada sistem. Silakan coba beberapa saat lagi.',
        },
        { status: 500, headers: SAFE_API_HEADERS }
      );
    }

    const wargaRow = wargaQuery.data as {
      nik: string;
      nama: string;
      kategori: KategoriWarga;
    } | null;

    let lastTransactionWaktu: string | null = null;

    if (wargaRow) {
      // Ambil 1 transaksi sah terbaru dari tabel transaksi_lpg (SELECT only)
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
            message: 'Terjadi gangguan sementara pada sistem. Silakan coba beberapa saat lagi.',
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
      intervalHari: unitSettings.intervalHari,
    });

    return NextResponse.json(
      {
        success: true,
        data: result,
        unit: unitSettings,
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
