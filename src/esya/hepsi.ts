import type { Icerik } from '../sim/erisim';
import { cezve } from './cezve';
import type { Esya } from './esya';
import { KOLI_ESYALARI } from './koliler';
import { SANDIK } from './sandik';

const hepsi: Esya[] = [cezve, ...SANDIK, ...KOLI_ESYALARI];
export const ESYALAR: Record<string, Esya> = Object.fromEntries(hepsi.map((e) => [e.id, e]));

/** Boya işi olan eşyalar; günün işinde rengi değişebilir. */
export const BOYALI = hepsi.filter((e) => e.islemler.includes('boya')).map((e) => e.id);

const KOLI = ['mutfak', 'okul', 'balikci', 'plakci', 'bakkal', 'berber', 'lunapark', 'gar'];
/** Müşterilerin eşyaları getirme sırası. */
export const ICERIK: Icerik = {
  sandik: [cezve, ...SANDIK].map((e) => e.id),
  koliler: KOLI.map((id, i) => ({ id, esyalar: KOLI_ESYALARI.slice(i * 3, i * 3 + 3).map((e) => e.id) })),
};

export type Musteri = 'sukran' | 'nuri' | 'kaptan' | 'defne' | 'hikmet';
const GETIREN: Record<Musteri, string[]> = {
  sukran: ['cezve', 'dikismakinesi', 'utu', 'kahvedegirmeni', 'caydanlik', 'fon', 'kolonya'],
  nuri: ['radyo', 'calarsaat', 'pikap', 'yazarkasa', 'okulzili', 'berberkoltugu', 'carpisanaraba'],
  kaptan: ['gazlambasi', 'semaver', 'fener', 'dumen', 'oltamakinesi', 'garsaati', 'lokomotif'],
  defne: ['bisikletzili', 'tramvay', 'kalemtiras', 'kure', 'biskuvi', 'donmedolap', 'atlikarinca'],
  hikmet: ['daktilo', 'telefon', 'fotomakinesi', 'havan', 'gramofon', 'metronom', 'terazi', 'bavul'],
};
export const MUSTERI: Record<string, Musteri> = Object.fromEntries(
  (Object.entries(GETIREN) as [Musteri, string[]][]).flatMap(([m, l]) => l.map((e) => [e, m])),
);
