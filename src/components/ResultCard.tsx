'use client';

import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  History,
  MessageCircle,
  User,
  UserX,
} from 'lucide-react';
import { CekNikResult } from '@/types/cek-nik';
import { LpgCylinderIcon } from '@/components/LpgCylinderIcon';

interface ResultCardProps {
  result: CekNikResult;
  onOpenDaftarModal: (prefillNik?: string) => void;
  onBackToInitial: () => void;
}

function CategoryBadge({ kategori }: { kategori?: string }) {
  if (!kategori) return null;
  const isMikro = kategori === 'Usaha Mikro';
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold tracking-wide ${
        isMikro
          ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300/80'
          : 'bg-sky-100 text-sky-900 ring-1 ring-sky-300/80'
      }`}
    >
      {kategori}
    </span>
  );
}

function CitizenSummaryRow({
  nama,
  kategori,
  accentClass,
}: {
  nama?: string;
  kategori?: string;
  accentClass: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-sm">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${accentClass}`}
        >
          <User className="h-[18px] w-[18px]" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Nama Lengkap
          </p>
          <p className="truncate text-base font-extrabold text-slate-900 sm:text-lg">
            {nama || '-'}
          </p>
        </div>
      </div>
      <CategoryBadge kategori={kategori} />
    </div>
  );
}

function BackToInitialButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-5 py-3.5 text-sm font-extrabold text-slate-800 shadow-sm transition-all duration-150 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-950 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-slate-300 sm:w-auto sm:text-base"
    >
      <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
      Kembali ke Halaman Cek Awal
    </button>
  );
}

export function ResultCard({
  result,
  onOpenDaftarModal,
  onBackToInitial,
}: ResultCardProps) {
  // Kondisi A — NIK Belum Terdaftar
  if (result.status === 'NOT_REGISTERED') {
    return (
      <section
        aria-live="polite"
        className="animate-fade-in-up overflow-hidden rounded-2xl border border-rose-200/90 bg-gradient-to-b from-rose-50/90 via-rose-50/40 to-white p-5 shadow-card sm:p-7"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 ring-1 ring-rose-200/90">
            <UserX className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex-1 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-white px-3 py-1 font-mono text-xs font-bold tracking-wider text-rose-800 ring-1 ring-rose-200">
                NIK {result.nik}
              </span>
              <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                Belum Terdaftar
              </span>
            </div>

            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Data Anda Belum Terdaftar
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                NIK Anda belum terdaftar di pangkalan KDMP. Silakan daftar
                terlebih dahulu agar bisa membeli gas LPG 3 Kg.
              </p>
            </div>

            <div className="flex flex-col gap-3 border-t border-rose-200/60 pt-4 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => onOpenDaftarModal(result.nik)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-all duration-150 hover:bg-brand-hover hover:shadow-md active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-brand/30 focus:ring-offset-2 sm:w-auto sm:text-base"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Daftar / Hubungi Admin KDMP
              </button>
              <BackToInitialButton onClick={onBackToInitial} />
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
        className="animate-fade-in-up overflow-hidden rounded-2xl border-2 border-emerald-300 bg-gradient-to-b from-emerald-50 via-emerald-50/50 to-white p-5 shadow-card sm:p-7"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                <LpgCylinderIcon className="h-3.5 w-3.5" />
                Status Layak Beli
              </span>
              <h2 className="mt-2 text-xl font-extrabold tracking-tight text-emerald-950 sm:text-2xl">
                Bisa Membeli Gas Sekarang
              </h2>
            </div>

            <CitizenSummaryRow
              nama={result.nama}
              kategori={result.kategori}
              accentClass="bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
            />

            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3.5">
              <p className="text-sm font-medium leading-relaxed text-emerald-950 sm:text-base">
                Anda sudah terdaftar dan belum pernah mengambil jatah gas. Silakan
                datang ke pangkalan membawa KTP/KK asli untuk pembelian pertama.
              </p>
            </div>

            <div className="border-t border-emerald-200/60 pt-3">
              <BackToInitialButton onClick={onBackToInitial} />
            </div>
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
        className="animate-fade-in-up overflow-hidden rounded-2xl border-2 border-emerald-300 bg-gradient-to-b from-emerald-50 via-emerald-50/50 to-white p-5 shadow-card sm:p-7"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                Jatah Terbuka
              </span>
              <h2 className="mt-2 text-xl font-extrabold tracking-tight text-emerald-950 sm:text-2xl">
                Sudah Bisa Membeli Kembali
              </h2>
            </div>

            <CitizenSummaryRow
              nama={result.nama}
              kategori={result.kategori}
              accentClass="bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <History className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  Waktu Pembelian Terakhir
                </p>
                <p className="mt-1.5 text-sm font-bold leading-snug text-slate-900 sm:text-base">
                  {result.transaksiTerakhir?.formattedDateTime || '-'}
                </p>
              </div>

              <div className="rounded-xl border-2 border-emerald-300 bg-emerald-100/70 p-4 shadow-sm">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                  <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Dapat Membeli Lagi Mulai
                </p>
                <p className="mt-1.5 text-base font-extrabold leading-snug text-emerald-950 sm:text-lg">
                  {result.intervalHari === 0
                    ? 'Setiap hari (tanpa jeda)'
                    : result.jadwalBerikutnya?.formattedDateShort || '-'}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-emerald-800">
                  Aktif mulai pukul 00.00 WIB
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3.5">
              <p className="text-sm font-medium leading-relaxed text-emerald-950 sm:text-base">
                Jatah pembelian Anda sudah terbuka. Silakan datang ke pangkalan
                dengan membawa KTP/KK.
              </p>
            </div>

            <div className="border-t border-emerald-200/60 pt-3">
              <BackToInitialButton onClick={onBackToInitial} />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Kondisi C2 — NIK Terdaftar, Masih Dalam Masa Tunggu (Hanya 1 badge sisa hari di pojok kanan atas)
  return (
    <section
      aria-live="polite"
      className="animate-fade-in-up overflow-hidden rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-50 via-amber-50/50 to-white p-5 shadow-card sm:p-7"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm">
          <Clock className="h-7 w-7" aria-hidden="true" />
        </div>
        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/90 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-950">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Masa Tunggu ({result.intervalHari} Hari)
              </span>
              <h2 className="mt-2 text-xl font-extrabold tracking-tight text-amber-950 sm:text-2xl">
                Belum Waktunya Membeli
              </h2>
            </div>
            {result.sisaHariLabel && (
              <span className="inline-flex items-center rounded-xl bg-amber-600 px-3.5 py-1.5 text-sm font-extrabold text-white shadow-sm">
                {result.sisaHariLabel}
              </span>
            )}
          </div>

          <CitizenSummaryRow
            nama={result.nama}
            kategori={result.kategori}
            accentClass="bg-amber-50 text-amber-700 ring-1 ring-amber-200"
          />

          <div className="space-y-3">
            <div className="rounded-xl border-2 border-amber-400/90 bg-white p-4 shadow-sm sm:p-5">
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-800">
                <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                Dapat Membeli Lagi Mulai
              </p>
              <p className="mt-1.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                {result.jadwalBerikutnya?.formattedDateLong}
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-600 sm:text-sm">
                Aktif mulai pukul 00.00 WIB pada tanggal tersebut
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <History className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Waktu Pembelian Terakhir
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
                {result.transaksiTerakhir?.formattedDateTime || '-'}
              </p>
            </div>
          </div>

          <div className="border-t border-amber-200/70 pt-3">
            <BackToInitialButton onClick={onBackToInitial} />
          </div>
        </div>
      </div>
    </section>
  );
}
