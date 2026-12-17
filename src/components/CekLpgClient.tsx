'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Info,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Store,
  X,
} from 'lucide-react';
import { CekNikApiResponse, CekNikResult, UnitSettings } from '@/types/cek-nik';
import { ResultCard } from '@/components/ResultCard';
import { DaftarWargaModal } from '@/components/DaftarWargaModal';
import { HubungiDevModal } from '@/components/HubungiDevModal';
import { LpgCylinderIcon } from '@/components/LpgCylinderIcon';

interface CekLpgClientProps {
  initialUnit: UnitSettings;
  activeUnits?: UnitSettings[];
  tiktokUrl: string;
  devWa: string;
  initialVerificationCode: string;
}

function generateFourDigitCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function getUnitKey(unit: UnitSettings): string {
  return unit.id || unit.kodeWilayah || unit.namaUnit;
}

function formatWaHref(rawPhone: string, text?: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${normalized}${query}`;
}

function TikTokIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.74a4.85 4.85 0 0 1-1.01-.05Z" />
    </svg>
  );
}

function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.78 14.12c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1.01-.33-1.73-.64-3.04-1.31-5.02-4.38-5.17-4.58-.15-.2-1.24-1.65-1.24-3.14 0-1.5.78-2.23 1.06-2.54.28-.31.6-.38.8-.38.2 0 .4 0 .58.01.19.01.44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.31.39-.45.53-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.65-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.08.13.08.73-.16 1.41Z" />
    </svg>
  );
}

const SEARCH_GUIDE_STEPS = [
  'Wajib pilih daerah KDMP terlebih dahulu.',
  'Siapkan kartu identitas (KTP) Anda lalu ketik 16 digit NIK.',
  'Ketik 4 digit kode verifikasi lalu tekan Cek Data.',
  'Jika belum terdaftar, silahkan klik Daftar / Hubungi Manager.',
];

export function CekLpgClient({
  initialUnit,
  activeUnits,
  tiktokUrl,
  devWa,
  initialVerificationCode,
}: CekLpgClientProps) {
  const unitsList =
    activeUnits && activeUnits.length > 0 ? activeUnits : [initialUnit];

  const [unit, setUnit] = useState<UnitSettings>(initialUnit);
  const [selectedUnitKey, setSelectedUnitKey] = useState<string>(
    getUnitKey(initialUnit)
  );
  const [nikInput, setNikInput] = useState('');
  const [verificationCode, setVerificationCode] = useState(initialVerificationCode);
  const [codeInput, setCodeInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CekNikResult | null>(null);
  const [regionNote, setRegionNote] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalPrefillNik, setModalPrefillNik] = useState('');
  const [isDevModalOpen, setIsDevModalOpen] = useState(false);

  const nikInputRef = useRef<HTMLInputElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

  const isUnitInactive = unit.aktif === false;
  const effectiveAdminWa = unit.adminWa?.trim() || devWa;
  const activeTikTokHref = unit.tiktokUrl?.trim() || tiktokUrl;
  const quickManagerWaHref = formatWaHref(
    effectiveAdminWa,
    `Halo Manager ${unit.namaUnit}, saya ingin bertanya terkait jadwal/pendaftaran LPG 3 Kg.`
  );

  useEffect(() => {
    const handlePopState = () => {
      setResult(null);
      setRegionNote(null);
      setNikInput('');
      setCodeInput('');
      setVerificationCode(generateFourDigitCode());
      setErrorMessage(null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectUnit = (nextKey: string) => {
    setSelectedUnitKey(nextKey);
    const matched = unitsList.find((item) => getUnitKey(item) === nextKey);
    if (matched) {
      setUnit(matched);
      setResult(null);
      setRegionNote(null);
      setErrorMessage(null);
    }
  };

  const handleNikChange = (rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 16);
    setNikInput(digitsOnly);
    if (errorMessage) setErrorMessage(null);
  };

  const handleCodeChange = (rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 4);
    setCodeInput(digitsOnly);
    if (errorMessage) setErrorMessage(null);
  };

  const handleRefreshCode = () => {
    setVerificationCode(generateFourDigitCode());
    setCodeInput('');
    if (errorMessage) setErrorMessage(null);
  };

  const handleClearNik = () => {
    setNikInput('');
    setErrorMessage(null);
    nikInputRef.current?.focus();
  };

  const handleBackToInitial = () => {
    setResult(null);
    setRegionNote(null);
    setNikInput('');
    setCodeInput('');
    setVerificationCode(generateFourDigitCode());
    setErrorMessage(null);

    if (typeof window !== 'undefined') {
      if (window.history.state?.cekLpgView === 'result') {
        window.history.replaceState(null, '');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.setTimeout(() => {
        nikInputRef.current?.focus();
      }, 60);
    }
  };

  const handleOpenModal = (prefill?: string) => {
    const candidate =
      prefill ?? (result?.nik || (nikInput.length === 16 ? nikInput : ''));
    setModalPrefillNik(candidate);
    setIsModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setRegionNote(null);

    if (isUnitInactive) {
      setErrorMessage(
        `Wilayah ${unit.namaUnit} sedang nonaktif. Silakan pilih daerah KDMP aktif atau hubungi administrator.`
      );
      return;
    }

    const cleanNik = nikInput.trim();
    if (!/^\d{16}$/.test(cleanNik)) {
      setErrorMessage(
        cleanNik.length === 0
          ? 'Silakan ketik 16 digit NIK Anda terlebih dahulu.'
          : `NIK harus terdiri dari tepat 16 digit angka (saat ini baru ${cleanNik.length} digit).`
      );
      nikInputRef.current?.focus();
      return;
    }

    const cleanCode = codeInput.trim();
    if (cleanCode.length !== 4 || cleanCode !== verificationCode) {
      setErrorMessage(
        cleanCode.length === 0
          ? 'Silakan ketik 4 digit kode verifikasi yang tertera.'
          : 'Kode verifikasi tidak sesuai. Silakan periksa kembali atau muat ulang kode.'
      );
      codeInputRef.current?.focus();
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/cek-nik', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nik: cleanNik,
          kodeWilayah: unit.kodeWilayah,
          wilayahId: unit.id,
        }),
      });

      const payload: CekNikApiResponse = await response.json();

      if (payload.unit) {
        setUnit(payload.unit);
      }

      if (!response.ok || !payload.success || !payload.data) {
        setErrorMessage(
          payload.message || 'Gagal memeriksa jadwal pembelian. Silakan coba kembali.'
        );
        return;
      }

      if (typeof window !== 'undefined') {
        window.history.pushState({ cekLpgView: 'result' }, '');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      setResult(payload.data);
      setRegionNote(payload.message || null);
      setVerificationCode(generateFourDigitCode());
      setCodeInput('');
    } catch {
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
      : `Jeda ${unit.intervalHari} hari sekali`;

  const isNikComplete = nikInput.length === 16;

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6F9]">
      <header className="w-full rounded-b-2xl bg-gradient-to-r from-[#C81600] via-[#DC1800] to-[#E51E00] text-white shadow-md sm:rounded-b-3xl">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={() => {
              if (result) handleBackToInitial();
            }}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm sm:h-11 sm:w-11">
              <LpgCylinderIcon className="h-8 w-8 sm:h-9 sm:w-9" />
            </div>
            <div className="leading-tight">
              <span className="text-lg font-bold tracking-tight text-white sm:text-xl">
                Cek LPG <span className="font-extrabold">KDMP</span>
              </span>
            </div>
          </button>

          <nav aria-label="Tautan cepat" className="flex items-center gap-1.5 sm:gap-2">
            <a
              href={activeTikTokHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`TikTok ${unit.namaUnit}`}
              title={`TikTok ${unit.namaUnit}`}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:bg-white/15 active:scale-95 focus:outline-none focus:ring-2 focus:ring-white/60"
            >
              <TikTokIcon className="h-5 w-5" />
            </a>
            <a
              href={quickManagerWaHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp Manager ${unit.namaUnit}`}
              title={`Hubungi Manager ${unit.namaUnit} via WhatsApp`}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:bg-white/15 active:scale-95 focus:outline-none focus:ring-2 focus:ring-white/60"
            >
              <WhatsAppIcon className="h-5 w-5" />
            </a>
          </nav>
        </div>
      </header>

      <section className="mx-auto w-full max-w-5xl px-4 pb-5 pt-5 text-center sm:px-6 sm:pb-7 sm:pt-7">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {result ? (
            <>
              Hasil Cek <span className="text-brand-bright">Jadwal Gas LPG 3 Kg</span>
            </>
          ) : (
            <>
              Cek Jadwal Pembelian{' '}
              <span className="text-brand-bright">Gas LPG 3 Kg</span>
            </>
          )}
        </h1>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-bold text-slate-800 shadow-sm sm:text-sm">
            <Store className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            {unit.namaUnit}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold sm:text-sm ${isUnitInactive
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-brand-border bg-brand-soft text-brand'
              }`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {isUnitInactive ? 'Wilayah Nonaktif' : intervalNote}
          </span>
        </div>

        {unit.alamatUnit && (
          <p className="mt-2 inline-flex items-center justify-center gap-1.5 text-xs text-slate-500 sm:text-sm">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{unit.alamatUnit}</span>
          </p>
        )}

        {isUnitInactive && (
          <div
            role="status"
            className="mx-auto mt-4 flex max-w-xl items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800 sm:text-sm"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Layanan {unit.namaUnit} sedang nonaktif. Silakan pilih daerah KDMP aktif lainnya.
            </span>
          </div>
        )}
      </section>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-8 sm:px-6">
        {result ? (
          <div className="mx-auto w-full max-w-2xl space-y-3">
            {regionNote && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900 sm:text-sm"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span>{regionNote}</span>
              </div>
            )}
            <ResultCard
              result={result}
              onOpenDaftarModal={(prefill) => handleOpenModal(prefill)}
              onBackToInitial={handleBackToInitial}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <aside className="order-2 lg:order-1 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card sm:p-6">
                <div className="flex items-center gap-2.5 pb-4">
                  <Info className="h-4 w-4" aria-hidden="true" />
                  <h2 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                    Petunjuk Pencarian
                  </h2>
                </div>

                <ol className="space-y-3">
                  {SEARCH_GUIDE_STEPS.map((stepText, index) => {
                    const isFirstStep = index === 0;
                    const isLastStep = index === SEARCH_GUIDE_STEPS.length - 1;
                    return (
                      <li
                        key={index}
                        className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50/85 px-4 py-3 text-sm leading-relaxed text-slate-800"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-brand shadow-sm ring-1 ring-rose-200">
                          {index + 1}
                        </span>
                        <span className="flex-1 font-medium">
                          {isFirstStep ? (
                            <>
                              Wajib pilih daerah KDMP terlebih dahulu.
                              <span className="mt-0.5 block text-xs font-normal italic text-slate-500">
                                (link TikTok &amp; WA di atas otomatis menyesuaikan daerah terpilih)
                              </span>
                            </>
                          ) : isLastStep ? (
                            <>
                              Jika belum terdaftar, silahkan klik{' '}
                              <button
                                type="button"
                                onClick={() => handleOpenModal()}
                                className="font-bold text-brand underline decoration-brand/40 underline-offset-2 transition hover:text-brand-hover"
                              >
                                Daftar / Hubungi Manager
                              </button>
                              .
                            </>
                          ) : (
                            stepText
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </aside>

            <div className="order-1 lg:order-2 lg:col-span-7">
              <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card sm:p-7">
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <label
                      htmlFor="select-daerah-kdmp"
                      className="block text-sm font-extrabold text-slate-900 sm:text-base"
                    >
                      Pilih Daerah KDMP
                    </label>
                    <select
                      id="select-daerah-kdmp"
                      value={selectedUnitKey}
                      onChange={(e) => handleSelectUnit(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50/80 px-4 py-3.5 text-sm font-bold text-slate-900 shadow-xs transition focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 sm:text-base"
                    >
                      {unitsList.map((item) => {
                        const key = getUnitKey(item);
                        return (
                          <option key={key} value={key}>
                            {item.namaUnit}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="input-nik-warga"
                        className="text-sm font-extrabold text-slate-900 sm:text-base"
                      >
                        NIK (Nomor Induk Kependudukan)
                      </label>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums transition-colors ${isNikComplete
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                          }`}
                      >
                        {isNikComplete && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        {nikInput.length} / 16 digit
                      </span>
                    </div>

                    <div className="relative mt-2">
                      <input
                        ref={nikInputRef}
                        id="input-nik-warga"
                        name="nik"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={16}
                        autoComplete="off"
                        disabled={isUnitInactive}
                        value={nikInput}
                        onChange={(e) => handleNikChange(e.target.value)}
                        placeholder="Masukkan 16 digit NIK..."
                        aria-describedby="nik-helper-text"
                        className="w-full rounded-xl border border-slate-200 bg-slate-100/80 py-3.5 pl-4 pr-12 font-mono text-base font-bold tracking-[0.12em] tabular-nums text-slate-900 transition-all placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-60 sm:py-4 sm:text-xl sm:tracking-[0.16em]"
                      />
                      {nikInput.length > 0 && !isUnitInactive && (
                        <button
                          type="button"
                          onClick={handleClearNik}
                          aria-label="Hapus NIK"
                          title="Hapus NIK"
                          className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg bg-slate-200/80 text-slate-700 transition hover:bg-slate-300 hover:text-slate-900 active:scale-95 focus:outline-none focus:ring-2 focus:ring-slate-400"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <p id="nik-helper-text" className="mt-1.5 text-xs text-slate-600">
                      Pastikan nomor sesuai dengan yang tertera di KTP
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="input-kode-verifikasi"
                      className="block text-sm font-extrabold text-slate-900 sm:text-base"
                    >
                      Kode Verifikasi
                    </label>
                    <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-stretch">
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-100/90 px-3.5 py-2.5 sm:w-44 sm:shrink-0">
                        <span
                          aria-label={`Kode verifikasi: ${verificationCode.split('').join(' ')}`}
                          className="select-none font-mono text-xl font-extrabold tracking-[0.25em] text-slate-800"
                        >
                          {verificationCode}
                        </span>
                        <button
                          type="button"
                          onClick={handleRefreshCode}
                          disabled={isUnitInactive}
                          aria-label="Muat ulang kode verifikasi"
                          title="Ganti kode verifikasi"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 hover:text-brand active:scale-95 focus:outline-none focus:ring-2 focus:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </button>
                      </div>

                      <input
                        ref={codeInputRef}
                        id="input-kode-verifikasi"
                        name="verificationCode"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={4}
                        autoComplete="off"
                        disabled={isUnitInactive}
                        value={codeInput}
                        onChange={(e) => handleCodeChange(e.target.value)}
                        placeholder="Ketik 4 angka di samping"
                        className="w-full rounded-xl border border-slate-200 bg-slate-100/80 px-4 py-3 font-mono text-base font-bold tracking-[0.2em] tabular-nums text-slate-900 transition-all placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-60"
                      />
                    </div>
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="animate-fade-in-up flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
                    >
                      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading || isUnitInactive}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-bright px-6 py-3.5 text-base font-extrabold text-white shadow-sm transition-all duration-150 hover:bg-brand-hover hover:shadow-md active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-brand/35 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-75 sm:py-4"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        Sedang Memeriksa...
                      </>
                    ) : (
                      <>
                        <Search className="h-5 w-5" aria-hidden="true" />
                        Cek Data
                      </>
                    )}
                  </button>
                </form>
              </section>
            </div>
          </div>
        )}
      </main>

      <footer className="mx-auto w-full max-w-5xl px-4 pb-5 sm:px-6 sm:pb-6">
        <div className="flex flex-col items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 text-center text-xs text-slate-600 shadow-sm sm:flex-row sm:px-6 sm:text-left sm:text-sm">
          <span className="font-medium">
            &copy; 2026 | {' '}
            <button
              type="button"
              onClick={() => setIsDevModalOpen(true)}
              className="cursor-pointer rounded font-semibold text-brand underline-offset-2 transition hover:underline focus:outline-none focus:ring-2 focus:ring-brand/25"
            >
              PunyaApps
            </button>
          </span>
          <span className="font-bold text-slate-700">Versi 1.2.0</span>
        </div>
      </footer>

      <DaftarWargaModal
        isOpen={isModalOpen}
        initialNik={modalPrefillNik}
        namaUnit={unit.namaUnit}
        adminWa={effectiveAdminWa}
        onClose={() => setIsModalOpen(false)}
      />

      <HubungiDevModal
        isOpen={isDevModalOpen}
        devWa={devWa}
        onClose={() => setIsDevModalOpen(false)}
      />
    </div>
  );
}