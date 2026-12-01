'use client';

import { FormEvent, useRef, useState } from 'react';
import {
  Flame,
  Info,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CekNikApiResponse, CekNikResult, UnitSettings } from '@/types/cek-nik';
import { HelpRegisterButton, ResultCard } from '@/components/ResultCard';
import { DaftarWargaModal } from '@/components/DaftarWargaModal';

interface CekLpgClientProps {
  initialUnit: UnitSettings;
}

export function CekLpgClient({ initialUnit }: CekLpgClientProps) {
  const [unit, setUnit] = useState<UnitSettings>(initialUnit);
  const [nikInput, setNikInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CekNikResult | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalPrefillNik, setModalPrefillNik] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  const handleNikChange = (rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 16);
    setNikInput(digitsOnly);
    if (errorMessage) setErrorMessage(null);
  };

  const handleClear = () => {
    setNikInput('');
    setErrorMessage(null);
    setResult(null);
    inputRef.current?.focus();
  };

  const handleOpenModal = (prefill?: string) => {
    const candidate = prefill ?? (nikInput.length === 16 ? nikInput : '');
    setModalPrefillNik(candidate);
    setIsModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const cleanNik = nikInput.trim();
    if (!/^\d{16}$/.test(cleanNik)) {
      setResult(null);
      setErrorMessage(
        cleanNik.length === 0
          ? 'Silakan ketik 16 digit NIK Anda terlebih dahulu.'
          : `NIK harus 16 digit angka (saat ini baru ${cleanNik.length} digit).`
      );
      inputRef.current?.focus();
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/cek-nik', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nik: cleanNik }),
      });

      const payload: CekNikApiResponse = await response.json();

      if (!response.ok || !payload.success || !payload.data) {
        setResult(null);
        setErrorMessage(
          payload.message || 'Gagal memeriksa jadwal pembelian. Silakan coba kembali.'
        );
        return;
      }

      if (payload.unit) {
        setUnit(payload.unit);
      }
      setResult(payload.data);
    } catch {
      setResult(null);
      setErrorMessage(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const intervalNote =
    unit.intervalHari === 0
      ? 'Tanpa jeda hari pembelian'
      : `Jeda pembelian ${unit.intervalHari} hari sekali`;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b border-slate-200/80 bg-white shadow-sm">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-sm sm:h-14 sm:w-14">
              <Flame className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand ring-1 ring-brand-border">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Layanan Warga Resmi
                </span>
                <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {intervalNote}
                </span>
              </div>
              <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Cek Jadwal Pembelian Gas LPG 3 Kg
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-brand sm:text-base">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{unit.namaUnit}</span>
              </p>
              {unit.alamatUnit && (
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  {unit.alamatUnit}
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Section */}
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="space-y-5">
          {/* Card Input Cek NIK */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="input-nik-warga"
                    className="text-base font-extrabold text-slate-900 sm:text-lg"
                  >
                    Masukkan NIK (16 Digit)
                  </label>
                  <span
                    className={`text-xs font-bold tabular-nums sm:text-sm ${
                      nikInput.length === 16 ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {nikInput.length}/16 digit
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  Ketik 16 angka Nomor Induk Kependudukan sesuai KTP atau KK Anda.
                </p>

                <div className="relative mt-3">
                  <input
                    ref={inputRef}
                    id="input-nik-warga"
                    name="nik"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={16}
                    autoComplete="off"
                    value={nikInput}
                    onChange={(e) => handleNikChange(e.target.value)}
                    placeholder="Contoh: 3504120508900001"
                    aria-describedby="nik-helper-text"
                    className="w-full rounded-2xl border-2 border-slate-300 bg-slate-50 py-4 pl-4 pr-12 font-mono text-lg font-bold tracking-widest text-slate-900 transition placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/15 sm:py-[18px] sm:text-2xl"
                  />
                  {nikInput.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClear}
                      aria-label="Hapus NIK"
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-200/80 text-slate-700 transition hover:bg-slate-300 hover:text-slate-900"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
                >
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-brand px-6 py-4 text-base font-extrabold text-white shadow-sm transition hover:bg-brand-hover focus:outline-none focus:ring-4 focus:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-70 sm:text-lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    Sedang Memeriksa...
                  </>
                ) : (
                  <>
                    <Search className="h-5 w-5" aria-hidden="true" />
                    Cek Jadwal Pembelian
                  </>
                )}
              </button>

              <p
                id="nik-helper-text"
                className="text-center text-xs text-slate-500 sm:text-sm"
              >
                Pengecekan gratis dan hanya menampilkan status jatah pembelian Anda.
              </p>
            </form>
          </section>

          {/* Hasil Pengecekan + Tombol Bantuan di bawah kartu hasil */}
          {result && (
            <div className="space-y-3">
              <ResultCard
                result={result}
                onOpenDaftarModal={(prefill) => handleOpenModal(prefill)}
              />
              {result.status !== 'NOT_REGISTERED' && (
                <HelpRegisterButton
                  compact
                  onClick={() => handleOpenModal(result.nik)}
                />
              )}
            </div>
          )}

          {/* Bagian Bawah Section Utama: Tombol Bantuan / Daftar Warga Baru */}
          <section className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-card">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900 sm:text-base">
                  Belum Terdaftar atau Butuh Bantuan?
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                  Kirim data diri Anda langsung ke WhatsApp Admin {unit.namaUnit}.
                </p>
              </div>
              <div className="sm:w-auto sm:shrink-0">
                <HelpRegisterButton onClick={() => handleOpenModal()} />
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/80">
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-between gap-1 px-4 py-5 text-center text-xs font-medium text-slate-500 sm:flex-row sm:px-6 sm:text-sm">
          <span>Cek LPG KDMP v1.0.0</span>
          <span>&copy; 2026 | PunyaApps</span>
        </div>
      </footer>

      {/* Pop-up Form Pendaftaran ke WhatsApp Admin */}
      <DaftarWargaModal
        isOpen={isModalOpen}
        initialNik={modalPrefillNik}
        namaUnit={unit.namaUnit}
        adminWa={unit.adminWa}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
