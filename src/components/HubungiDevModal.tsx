'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { buildDeveloperFeedbackUrl } from '@/lib/whatsapp';

interface HubungiDevModalProps {
  isOpen: boolean;
  devWa: string;
  onClose: () => void;
}

export function HubungiDevModal({
  isOpen,
  devWa,
  onClose,
}: HubungiDevModalProps) {
  const [nama, setNama] = useState('');
  const [pesan, setPesan] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resetAndClose = useCallback(() => {
    setNama('');
    setPesan('');
    setErrorMsg(null);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        resetAndClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, resetAndClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    const cleanNama = nama.trim();
    const cleanPesan = pesan.trim();

    if (!cleanNama) {
      setErrorMsg('Nama pengirim wajib diisi.');
      return;
    }

    if (!cleanPesan) {
      setErrorMsg('Isi pesan wajib diisi.');
      return;
    }

    const waUrl = buildDeveloperFeedbackUrl({
      devWa,
      senderName: cleanNama,
      message: cleanPesan,
    });

    window.open(waUrl, '_blank', 'noopener,noreferrer');
    resetAndClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-dev-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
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
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="modal-dev-title"
                  className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl"
                >
                  Kirim Pesan / Saran ke Pengembang
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Sampaikan masukan, kendala teknis, atau pertanyaan seputar
                  aplikasi Cek LPG KDMP kepada PunyaApps.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Tutup form pesan pengembang"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="dev-nama"
                className="block text-sm font-bold text-slate-800"
              >
                Nama
              </label>
              <input
                id="dev-nama"
                type="text"
                value={nama}
                onChange={(e) => {
                  setNama(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Masukkan nama Anda..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-3 text-base font-medium text-slate-900 transition placeholder:text-sm placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20"
                required
              />
            </div>

            <div>
              <label
                htmlFor="dev-pesan"
                className="block text-sm font-bold text-slate-800"
              >
                Isi Pesan
              </label>
              <textarea
                id="dev-pesan"
                rows={4}
                value={pesan}
                onChange={(e) => {
                  setPesan(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Tuliskan pesan, saran, atau kendala yang Anda alami..."
                className="mt-1.5 w-full resize-y rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-3 text-base font-medium text-slate-900 transition placeholder:text-sm placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20"
                required
              />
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
                onClick={resetAndClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 active:scale-[0.99]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:ring-offset-2 sm:text-base"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Kirim
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
