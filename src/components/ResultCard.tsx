'use client';

import {
  AlertCircle,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Flame,
  History,
  MessageCircle,
  User,
  UserPlus,
  UserX,
} from 'lucide-react';
import { CekNikResult } from '@/types/cek-nik';

interface ResultCardProps {
  result: CekNikResult;
  onOpenDaftarModal: (prefillNik?: string) => void;
}

function CategoryBadge({ kategori }: { kategori?: string }) {
  if (!kategori) return null;
  const isMikro = kategori === 'Usaha Mikro';
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold tracking-wide ${
        isMikro
          ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300/80'
          : 'bg-blue-100 text-blue-900 ring-1 ring-blue-300/80'
      }`}
    >
      {kategori}
    </span>
  );
}

export function ResultCard({ result, onOpenDaftarModal }: ResultCardProps) {
  // Kondisi A — NIK Belum Terdaftar
  if (result.status === 'NOT_REGISTERED') {
    return (
      <section
        aria-live="polite"
        className="rounded-2xl border-2 border-rose-200 bg-rose-50/90 p-5 shadow-card sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 ring-1 ring-rose-200">
            <UserX className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                NIK: {result.nik}
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
              Data Anda Belum Terdaftar
            </h2>
            <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
              NIK Anda belum terdaftar di pangkalan KDMP. Silakan daftar terlebih
              dahulu agar bisa membeli gas LPG 3 Kg.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenDaftarModal(result.nik)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-hover focus:outline-none focus:ring-4 focus:ring-brand/25 sm:w-auto sm:text-base"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Daftar / Hubungi Admin KDMP
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Kondisi B — NIK Terdaftar, Belum Pernah Membeli Gas (Transaksi Pertama)
  if (result.status === 'ELIGIBLE_FIRST') {
    return (
      <section
        aria-live="polite"
        className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5 shadow-card sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                Status Layak Beli
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-emerald-950 sm:text-2xl">
                Bisa Membeli Gas Sekarang
              </h2>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-white/95 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <User className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Nama Lengkap</p>
                    <p className="text-base font-bold text-slate-900 sm:text-lg">
                      {result.nama}
                    </p>
                  </div>
                </div>
                <CategoryBadge kategori={result.kategori} />
              </div>
            </div>

            <p className="text-sm font-medium leading-relaxed text-emerald-950 sm:text-base">
              Anda sudah terdaftar dan belum pernah mengambil jatah gas. Silakan
              datang ke pangkalan membawa KTP/KK asli untuk pembelian pertama.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Kondisi C1 — NIK Terdaftar, Sudah Pernah Membeli & Sudah Memasuki Jadwal Berikutnya
  if (result.status === 'ELIGIBLE_AGAIN') {
    return (
      <section
        aria-live="polite"
        className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5 shadow-card sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="flex-1 space-y-3.5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                Jatah Terbuka
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-emerald-950 sm:text-2xl">
                Sudah Bisa Membeli Kembali
              </h2>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-white/95 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <User className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Nama Lengkap</p>
                    <p className="text-base font-bold text-slate-900 sm:text-lg">
                      {result.nama}
                    </p>
                  </div>
                </div>
                <CategoryBadge kategori={result.kategori} />
              </div>

              <div className="grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <History className="h-3.5 w-3.5" aria-hidden="true" />
                    Tanggal Pembelian Terakhir
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {result.transaksiTerakhir?.formattedDateTime || '-'}
                  </p>
                </div>
                <div className="rounded-lg bg-emerald-50/80 p-3 ring-1 ring-emerald-200">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Jadwal Pembelian Berikutnya
                  </p>
                  <p className="mt-1 text-sm font-bold text-emerald-950">
                    {result.intervalHari === 0
                      ? 'Setiap hari (tanpa jeda)'
                      : result.jadwalBerikutnya?.formattedDateShort || '-'}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-sm font-medium leading-relaxed text-emerald-950 sm:text-base">
              Jatah pembelian Anda sudah terbuka. Silakan datang ke pangkalan
              dengan membawa KTP/KK.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Kondisi C2 — NIK Terdaftar, Masih Dalam Masa Tunggu
  return (
    <section
      aria-live="polite"
      className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm">
          <Clock className="h-7 w-7" aria-hidden="true" />
        </div>
        <div className="flex-1 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/90 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-950">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Masa Tunggu ({result.intervalHari} Hari)
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-amber-950 sm:text-2xl">
                Belum Waktunya Membeli
              </h2>
            </div>
            {result.sisaHariLabel && (
              <span className="inline-flex items-center rounded-xl bg-amber-600 px-3.5 py-1.5 text-sm font-extrabold text-white shadow-sm">
                {result.sisaHariLabel}
              </span>
            )}
          </div>

          {/* Highlight Besar Jadwal Berikutnya */}
          <div className="rounded-xl border-2 border-amber-300 bg-white p-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Dapat membeli lagi mulai:
            </p>
            <p className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
              {result.jadwalBerikutnya?.formattedDateLong}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">
              Mulai pukul 00.00 WIB{' '}
              {result.sisaHariLabel ? `• (${result.sisaHariLabel})` : ''}
            </p>
          </div>

          {/* Info Warga & Riwayat */}
          <div className="rounded-xl border border-amber-200 bg-white/90 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <User className="h-5 w-5 text-amber-700" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Nama Lengkap</p>
                  <p className="text-base font-bold text-slate-900 sm:text-lg">
                    {result.nama}
                  </p>
                </div>
              </div>
              <CategoryBadge kategori={result.kategori} />
            </div>

            <div className="grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <History className="h-3.5 w-3.5" aria-hidden="true" />
                  Tanggal Pembelian Terakhir
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {result.transaksiTerakhir?.formattedDateTime || '-'}
                </p>
              </div>
              <div className="rounded-lg bg-amber-50/70 p-3 ring-1 ring-amber-200">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                  <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Jadwal Pembelian Berikutnya
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {result.jadwalBerikutnya?.formattedDateShort || '-'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HelpRegisterButton({
  onClick,
  compact = false,
}: {
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white font-bold text-slate-800 shadow-sm transition hover:border-brand/40 hover:bg-brand-soft hover:text-brand focus:outline-none focus:ring-4 focus:ring-brand/15 ${
        compact ? 'px-4 py-3 text-sm' : 'px-5 py-3.5 text-sm sm:text-base'
      }`}
    >
      <UserPlus className="h-5 w-5 text-brand" aria-hidden="true" />
      Bantuan / Daftar Warga Baru
    </button>
  );
}
