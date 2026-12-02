import { KategoriWarga } from '@/types/cek-nik';

export const DEFAULT_DEV_WA = '6281330260060';

/**
 * Menormalkan nomor telepon Indonesia menjadi format internasional tanpa tanda '+'
 * untuk URL https://wa.me/<nomor>
 * Contoh: "+62 812-3456-7890" -> "6281234567890", "081234567890" -> "6281234567890"
 */
export function normalizeWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export interface WhatsAppRegistrationPayload {
  adminWa: string;
  namaUnit: string;
  nik: string;
  namaLengkap: string;
  dusunRtRw: string;
  kategori: KategoriWarga;
}

/**
 * Menyusun URL WhatsApp resmi dengan pesan pendaftaran warga baru yang rapi.
 */
export function buildWhatsAppRegisterUrl(payload: WhatsAppRegistrationPayload): string | null {
  const waNumber = normalizeWhatsAppNumber(payload.adminWa);
  if (!waNumber) return null;

  const lines = [
    `Halo Admin/Manager ${payload.namaUnit},`,
    '',
    'Saya ingin mendaftar sebagai penerima gas LPG 3 Kg dengan data berikut:',
    `- NIK: ${payload.nik.trim()}`,
    `- Nama Lengkap: ${payload.namaLengkap.trim()}`,
    `- Dusun & RT/RW: ${payload.dusunRtRw.trim()}`,
    `- Kategori: ${payload.kategori}`,
    '',
    'Mohon bantuannya untuk verifikasi dan pendaftaran. Terima kasih.',
  ];

  const encodedText = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${waNumber}?text=${encodedText}`;
}

export interface DeveloperFeedbackPayload {
  devWa?: string;
  senderName: string;
  message: string;
}

/**
 * Menyusun URL WhatsApp untuk mengirim pesan atau saran ke pengembang (PunyaApps).
 */
export function buildDeveloperFeedbackUrl(payload: DeveloperFeedbackPayload): string {
  const waNumber =
    normalizeWhatsAppNumber(payload.devWa || '') || DEFAULT_DEV_WA;

  const lines = [
    'Halo *PunyaApps*,',
    'Saya menghubungi dari aplikasi *Cek LPG KDMP*.',
    '',
    `*Nama:* ${payload.senderName.trim()}`,
    '*Pesan:*',
    payload.message.trim(),
  ];

  const encodedText = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${waNumber}?text=${encodedText}`;
}
