import { CekNikResult, KategoriWarga } from '@/types/cek-nik';

const WIB_TIMEZONE = 'Asia/Jakarta';
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Mengambil awal hari kalender zona waktu WIB (00:00:00.000 WIB)
 * tanpa bergantung pada timezone mesin/server.
 */
export function getWibCalendarStart(date: Date): Date {
  const wibShifted = new Date(date.getTime() + WIB_OFFSET_MS);
  const midnightWibAsUtcMs = Date.UTC(
    wibShifted.getUTCFullYear(),
    wibShifted.getUTCMonth(),
    wibShifted.getUTCDate()
  );
  return new Date(midnightWibAsUtcMs - WIB_OFFSET_MS);
}

/**
 * Format tanggal dan jam WIB, contoh: "Selasa, 1 Des 2026 • Pukul 11.36 WIB"
 */
export function formatWibDateTime(dateInput: string | Date): string {
  const date = new Date(dateInput);
  const dateLabel = new Intl.DateTimeFormat('id-ID', {
    timeZone: WIB_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);

  const timeParts = new Intl.DateTimeFormat('id-ID', {
    timeZone: WIB_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(date)
    .replace(':', '.');

  return `${dateLabel} • Pukul ${timeParts} WIB`;
}

/**
 * Format hari dan tanggal ringkas WIB tanpa jam, contoh: "Selasa, 8 Des 2026"
 */
export function formatWibDateShort(dateInput: string | Date): string {
  const date = new Date(dateInput);
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: WIB_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Format hari dan tanggal lengkap WIB tanpa jam, contoh: "Selasa, 8 Desember 2026"
 */
export function formatWibDateLong(dateInput: string | Date): string {
  const date = new Date(dateInput);
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: WIB_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Label sisa hari yang singkat dan ramah warga.
 */
export function formatRemainingDays(sisaHari: number): string {
  if (sisaHari <= 1) return 'Besok';
  return `${sisaHari} hari lagi`;
}

export interface EvaluateScheduleInput {
  nik: string;
  warga: {
    nama: string;
    kategori: KategoriWarga;
  } | null;
  lastTransactionWaktu: string | null;
  intervalHari: number;
  now?: Date;
}

/**
 * Menghitung kondisi hasil pengecekan jadwal pembelian gas LPG 3 Kg berdasarkan
 * tanggal kalender WIB (mulai pukul 00.00 WIB).
 */
export function evaluatePurchaseSchedule({
  nik,
  warga,
  lastTransactionWaktu,
  intervalHari,
  now = new Date(),
}: EvaluateScheduleInput): CekNikResult {
  const safeInterval =
    Number.isFinite(intervalHari) && intervalHari >= 0 ? Math.floor(intervalHari) : 7;

  // Kondisi A: NIK belum terdaftar di tabel warga
  if (!warga) {
    return {
      status: 'NOT_REGISTERED',
      nik,
      intervalHari: safeInterval,
      transaksiTerakhir: null,
      jadwalBerikutnya: null,
      sisaHari: 0,
      sisaHariLabel: null,
    };
  }

  // Kondisi B: NIK terdaftar, belum pernah memiliki transaksi sah
  if (!lastTransactionWaktu) {
    return {
      status: 'ELIGIBLE_FIRST',
      nik,
      nama: warga.nama,
      kategori: warga.kategori,
      intervalHari: safeInterval,
      transaksiTerakhir: null,
      jadwalBerikutnya: null,
      sisaHari: 0,
      sisaHariLabel: null,
    };
  }

  const lastTxDate = new Date(lastTransactionWaktu);
  const lastTxWibStart = getWibCalendarStart(lastTxDate);
  const todayWibStart = getWibCalendarStart(now);
  const nextPurchaseDate = new Date(lastTxWibStart.getTime() + safeInterval * ONE_DAY_MS);

  const transaksiTerakhir = {
    waktuIso: lastTxDate.toISOString(),
    formattedDateTime: formatWibDateTime(lastTxDate),
  };

  const jadwalBerikutnya = {
    dateIso: nextPurchaseDate.toISOString(),
    formattedDateShort: formatWibDateShort(nextPurchaseDate),
    formattedDateLong: formatWibDateLong(nextPurchaseDate),
  };

  // Kondisi C1: Interval 0 hari atau tanggal kalender WIB hari ini sudah mencapai/melewati jadwal berikutnya
  if (safeInterval === 0 || todayWibStart.getTime() >= nextPurchaseDate.getTime()) {
    return {
      status: 'ELIGIBLE_AGAIN',
      nik,
      nama: warga.nama,
      kategori: warga.kategori,
      intervalHari: safeInterval,
      transaksiTerakhir,
      jadwalBerikutnya,
      sisaHari: 0,
      sisaHariLabel: null,
    };
  }

  // Kondisi C2: Masih dalam masa tunggu
  const sisaHari = Math.max(
    1,
    Math.round((nextPurchaseDate.getTime() - todayWibStart.getTime()) / ONE_DAY_MS)
  );

  return {
    status: 'WAITING',
    nik,
    nama: warga.nama,
    kategori: warga.kategori,
    intervalHari: safeInterval,
    transaksiTerakhir,
    jadwalBerikutnya,
    sisaHari,
    sisaHariLabel: formatRemainingDays(sisaHari),
  };
}
