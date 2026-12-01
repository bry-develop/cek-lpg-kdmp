'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Check, MessageCircle, UserPlus, X } from 'lucide-react';
import { KategoriWarga } from '@/types/cek-nik';
import { buildWhatsAppRegisterUrl } from '@/lib/whatsapp';

interface DaftarWargaModalProps {
  isOpen: boolean;
  initialNik?: string;
  namaUnit: string;
  adminWa: string;
  onClose: () => void;
}

export function DaftarWargaModal({
  isOpen,
  initialNik = '',
  namaUnit,
  adminWa,
  onClose,
}: DaftarWargaModalProps) {
  const [nik, setNik] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [dusunRtRw, setDusunRtRw] = useState('');
  const [kategori, setKategori] = useState<KategoriWarga>('Rumah Tangga');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const cleaned = initialNik.replace(/\D/g, '').slice(0, 16);
      setNik(cleaned);
      setErrorMsg(null);
    }
  }, [isOpen, initialNik]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    const cleanNik = nik.trim();
    if (!/^\d{16}$/.test(cleanNik)) {
      setErrorMsg('NIK wajib diisi dengan tepat 16 digit angka.');
      return;
    }

    if (namaLengkap.trim().length < 2) {
      setErrorMsg('Nama lengkap sesuai KTP wajib diisi.');
      return;
    }

    if (dusunRtRw.trim().length < 2) {
      setErrorMsg('Dusun & RT/RW wajib diisi.');
      return;
    }

    const waUrl = buildWhatsAppRegisterUrl({
      adminWa,
      namaUnit,
      nik: cleanNik,
      namaLengkap,
      dusunRtRw,
      kategori,
    });

    if (!waUrl) {
      setErrorMsg(
        'Nomor WhatsApp Admin/Manager KDMP belum tersedia. Silakan hubungi petugas pangkalan secara langsung.'
      );
      return;
    }

    window.open(waUrl, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-daftar-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-fade-in-up w-full max-w-lg overflow-hidden rounded-t-3xl border border-slate-200/80 bg-white shadow-elevated sm:rounded-2xl">
        {/* Mobile sheet handle */}
        <div className="flex justify-center pt-3 sm:hidden">
          <span className="h-1.5 w-12 rounded-full bg-slate-200" aria-hidden="true" />
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand-border">
                <UserPlus className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="modal-daftar-title"
                  className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl"
                >
                  Daftar Warga Baru / Bantuan
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Lengkapi data berikut untuk mengirim permohonan ke WhatsApp
                  Admin <span className="font-semibold text-slate-800">{namaUnit}</span>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup form pendaftaran"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="daftar-nik"
                  className="block text-sm font-bold text-slate-800"
                >
                  NIK (16 Digit)
                </label>
                <span
                  className={`text-xs font-bold tabular-nums ${
                    nik.length === 16 ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  {nik.length} / 16 digit
                </span>
              </div>
              <input
                id="daftar-nik"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={16}
                value={nik}
                onChange={(e) => {
                  setNik(e.target.value.replace(/\D/g, '').slice(0, 16));
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Contoh: 3504120508900001"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-3 font-mono text-base font-bold tracking-[0.12em] tabular-nums text-slate-900 transition placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20"
                required
              />
            </div>

            <div>
              <label
                htmlFor="daftar-nama"
                className="block text-sm font-bold text-slate-800"
              >
                Nama Lengkap Sesuai KTP
              </label>
              <input
                id="daftar-nama"
                type="text"
                value={namaLengkap}
                onChange={(e) => {
                  setNamaLengkap(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Contoh: SITI AMINAH"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-3 text-base font-medium text-slate-900 transition placeholder:text-sm placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20"
                required
              />
            </div>

            <div>
              <label
                htmlFor="daftar-alamat"
                className="block text-sm font-bold text-slate-800"
              >
                Dusun &amp; RT/RW
              </label>
              <input
                id="daftar-alamat"
                type="text"
                value={dusunRtRw}
                onChange={(e) => {
                  setDusunRtRw(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Contoh: Dusun Krajan RT 01 / RW 03"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-3 text-base font-medium text-slate-900 transition placeholder:text-sm placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20"
                required
              />
            </div>

            <div>
              <span className="block text-sm font-bold text-slate-800">
                Kategori Penerima
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                {(['Rumah Tangga', 'Usaha Mikro'] as KategoriWarga[]).map((item) => {
                  const selected = kategori === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setKategori(item)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all active:scale-[0.99] ${
                        selected
                          ? 'border-brand bg-brand-soft text-brand shadow-sm ring-2 ring-brand/15'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800 sm:text-sm"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 active:scale-[0.99]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:ring-offset-2 sm:text-base"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Kirim ke WhatsApp Admin
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
