export type KategoriWarga = 'Rumah Tangga' | 'Usaha Mikro';

export interface UnitSettings {
  id?: string;
  kodeWilayah?: string;
  namaUnit: string;
  alamatUnit: string;
  adminWa: string;
  tiktokUrl?: string;
  intervalHari: number;
  aktif?: boolean;
}

export type CekNikResultStatus =
  | 'NOT_REGISTERED'
  | 'ELIGIBLE_FIRST'
  | 'ELIGIBLE_AGAIN'
  | 'WAITING';

export interface CekNikResult {
  status: CekNikResultStatus;
  nik: string;
  nama?: string;
  kategori?: KategoriWarga;
  intervalHari: number;
  transaksiTerakhir?: {
    waktuIso: string;
    formattedDateTime: string;
  } | null;
  jadwalBerikutnya?: {
    dateIso: string;
    formattedDateShort: string;
    formattedDateLong: string;
  } | null;
  sisaHari?: number;
  sisaHariLabel?: string | null;
}

export interface CekNikApiResponse {
  success: boolean;
  message?: string;
  data?: CekNikResult;
  unit?: UnitSettings;
}