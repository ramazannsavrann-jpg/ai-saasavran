// Ortak parçalar: tema, yazı tipi, zamanlama (seslendirmedeki kelimelere bağlı), küçük bileşenler.
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';

for (const [w, f] of [
  ['500', 'Inter-Medium.otf'],
  ['600', 'Inter-SemiBold.otf'],
  ['700', 'Inter-Bold.otf'],
  ['800', 'Inter-ExtraBold.otf'],
  ['900', 'Inter-Black.otf'],
] as const) {
  loadFont({family: 'Inter', url: staticFile(f), weight: w});
}

// "Sıcak Hava" teması (airfryer/TASARIM.md). Yeni konuya yeni tema gerekirse buraya eklenir.
export const C = {
  bg1: '#FFF6EC',
  bg2: '#FFE7D1',
  ink: '#1E1612',
  muted: '#7A6A5E',
  orange: '#E8541C',
  blue: '#1F5FBF',
  gold: '#B86E00',
  red: '#C8283C',
  card: '#FFFFFF',
  hl: '#FFD2AC',
  barBg: '#F4DECA',
  altyaziVurgu: '#FFB27A',
  rgbVurgu: '232,84,28',
  rgbHl: '255,210,172',
  rgbMavi: '31,95,191',
};

// Temalar (ayar.json "tema"). "sicak" = varsayılan Sıcak Hava. "yilbasi" = yılbaşı kırmızısı (13 Aralık, sahip isteği).
const SICAK = {...C};
const TEMALAR: Record<string, Partial<typeof C>> = {
  sicak: {},
  yilbasi: {
    bg1: '#FFEDEA',
    bg2: '#F7C3BF',
    ink: '#2A0A0E',
    muted: '#7E4A4F',
    orange: '#C8102E',
    gold: '#B8860B',
    red: '#9E0B1F',
    hl: '#FFC2C2',
    barBg: '#F5D3D3',
    altyaziVurgu: '#FF6B7A',
    blue: '#1E7B4F',
    rgbVurgu: '200,16,46',
    rgbHl: '255,194,194',
    rgbMavi: '30,123,79',
  },
  // "gece" = yılbaşı gecesi (koyu mor → bordo zemin, beyaz yazı, altın vurgu). 16 Aralık, hediye Short'u.
  gece: {
    bg1: '#2B0E3F',
    bg2: '#5A0F2A',
    ink: '#FFF7F0',
    muted: '#E3C9D6',
    orange: '#FF3D63',
    gold: '#F5C451',
    red: '#FF5A6E',
    blue: '#7FD4FF',
    card: '#FFFFFF',
    hl: '#FFE08A',
    barBg: 'rgba(255,255,255,0.16)',
    altyaziVurgu: '#FFD36B',
    rgbVurgu: '255,61,99',
    rgbHl: '255,224,138',
    rgbMavi: '127,212,255',
  },
  // "kapadokya" = gece mavisi zemin, altın vurgu, yavaş kar (16 Aralık, sahip isteği: Gemini'nin 4. önerisi). Kapadokya yılbaşı otelleri Short'u.
  kapadokya: {
    bg1: '#081430',
    bg2: '#172E5C',
    ink: '#FFFFFF',
    muted: '#B9C6E4',
    orange: '#D2263F',
    gold: '#F5C451',
    red: '#FF6B6B',
    blue: '#7FD4FF',
    card: '#FFFFFF',
    hl: '#FFE08A',
    barBg: 'rgba(255,255,255,0.14)',
    altyaziVurgu: '#F5C451',
    rgbVurgu: '245,196,81',
    rgbHl: '255,224,138',
    rgbMavi: '127,212,255',
  },
};
// "kiyafet" = kapadokya paleti (gece mavisi + altın) + sahne başına Gemini fotoğraf fonu (ayar.fonlar). 17 Aralık, yılbaşı kıyafet Short'u.
TEMALAR.kiyafet = {...TEMALAR.kapadokya};
let aktifTema = 'sicak';
/** Koyu zeminli tema mı (beyaz kartlarda koyu yazı, altın çerçeveli altyazı) */
export const koyuTema = () => aktifTema === 'gece' || aktifTema === 'kapadokya' || aktifTema === 'kiyafet';
/** Gece mavisi ailesi (kapadokya, kiyafet): lacivert altyazı, altın çerçeve, kar */
export const laciTema = () => aktifTema === 'kapadokya' || aktifTema === 'kiyafet';
export const temaAdi = () => aktifTema;
// Beyaz kart üstündeki yazı: koyu temada (gece) açık ink beyaz kartta görünmez
export const kartRenk = () => (koyuTema() ? {ink: '#2A1030', muted: '#8A6A7E', blue: '#1F5FBF', gold: '#B86E00'} : {ink: C.ink, muted: C.muted, blue: C.blue, gold: C.gold});
/** Sahne çizilmeden önce çağrılır: ayar.tema'ya göre renkleri değiştirir. */
export const temaUygula = (ayar: {tema?: string} | undefined) => {
  const t = ayar?.tema && TEMALAR[ayar.tema] ? ayar.tema : 'sicak';
  if (t === aktifTema) return;
  Object.assign(C, SICAK, TEMALAR[t]);
  aktifTema = t;
};
export const MOTOR_RENK: Record<string, string> = {
  ChatGPT: '#10785A',
  Claude: '#C45A28',
  Perplexity: '#1F5FBF',
  Gemini: '#963CA0',
};
export const FONT = 'Inter, sans-serif';

// Dil bazlı sabit yazılar (konuya özel yazılar ayar.json "t" ve "rm" içinde)
export const L = {
  tr: {olcum: 'Ölçüm', canliMotor: 'canlı aramalı yapay zekâ', aliciSorusu: 'alıcı sorusu', canliArama: 'canlı arama', kaydir: 'Kaydır →'},
  en: {olcum: 'Measured', canliMotor: 'live-search AIs', aliciSorusu: 'buyer questions', canliArama: 'live search', kaydir: 'Swipe →'},
};

export type Kelime = {w: string; s: number; e: number; c: number};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Ayar = any;

export type Veri = {
  ayar: Ayar;
  kel: Kelime[];
  dil: 'tr' | 'en';
  gruplar: number[][]; // sahne -> cümle numaraları
  bas: number[]; // sahne başlangıçları (sn)
  sure: number; // toplam (sn)
  kapak: boolean; // kapak/kart çiziminde altyazı ve geçiş yok
  sabit?: number; // kapak/kart: sahne bu karede sabit çizilir
};

export const VeriCtx = createContext<Veri | null>(null);
export const useVeri = () => {
  const v = useContext(VeriCtx);
  if (!v) throw new Error('VeriCtx yok');
  return v;
};

// Seslendirmeden türetilen zamanlama
export const hazirla = (ayar: Ayar, kel: Kelime[], dil: 'tr' | 'en', kapak = false): Veri => {
  const gruplar: number[][] = String(ayar.gruplar)
    .split('|')
    .map((g) => g.split(',').map(Number));
  const cBas = (c: number) => kel.find((k) => k.c === c)?.s ?? 0;
  const bas = gruplar.map((g, i) => (i === 0 ? 0 : Math.max(0, cBas(g[0]) - 0.28)));
  const sure = Math.round((kel[kel.length - 1].e + 2.6) * 10) / 10;
  return {ayar, kel, dil, gruplar, bas, sure, kapak};
};

// Bir cümlenin başladığı / bittiği an
export const cumleBas = (v: Veri, c: number) => v.kel.find((k) => k.c === c)?.s ?? 0;
export const cumleSon = (v: Veri, c: number) => {
  const ks = v.kel.filter((k) => k.c === c);
  return ks.length ? ks[ks.length - 1].e : 0;
};
const sade = (s: string) => s.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]/gu, '');
// Sahnenin cümlelerinde, verilen ifadeyle başlayan ilk kelimenin anı (yoksa yedek)
export const kelimeAn = (v: Veri, sahne: number, ifade: string, yedek: number, sonra = 0) => {
  const cs = v.gruplar[sahne];
  const aranan = sade(ifade);
  const k = v.kel.find((x) => cs.includes(x.c) && x.s >= sonra && sade(x.w).startsWith(aranan));
  return k ? k.s : yedek;
};

// Sahne içindeki kare <-> sesteki mutlak an
export const useAn = (sahne: number) => {
  const gercek = useCurrentFrame();
  const {fps} = useVideoConfig();
  const v = useVeri();
  const frame = v.sabit ?? gercek;
  const b = v.bas[sahne];
  return {frame, fps, v, an: (sn: number) => (sn - b) * fps};
};

export const yumusak = Easing.bezier(0.16, 1, 0.3, 1);
export const ac = (frame: number, bas: number, sure = 12) =>
  interpolate(frame, [bas, bas + sure], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: yumusak});
export const zipla = (frame: number, bas: number, sure: number, from: number, guc = 2) =>
  interpolate(frame, [bas, bas + sure], [from, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(guc))});

export const Sayac: React.FC<{deger: number; bas: number; sure?: number; frame: number}> = ({deger, bas, sure = 18, frame}) => (
  <>
    {Math.round(
      interpolate(frame, [bas, bas + sure], [0, deger], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}),
    )}
  </>
);

export const Logo: React.FC<{s?: number}> = ({s = 64}) => (
  <svg width={s} height={s} viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#0F6E5C" />
    <circle cx="32" cy="32" r="10" fill="#F4F7F5" />
    {Array.from({length: 10}).map((_, i) => {
      const a0 = (i * 36 * Math.PI) / 180;
      const a1 = ((i * 36 + 18) * Math.PI) / 180;
      const r = 20;
      return (
        <path
          key={i}
          d={`M ${32 + r * Math.cos(a0)} ${32 + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${32 + r * Math.cos(a1)} ${32 + r * Math.sin(a1)}`}
          stroke="#F4F7F5"
          strokeWidth={4}
          fill="none"
        />
      );
    })}
  </svg>
);

export const Zemin: React.FC = () => {
  const frame = useCurrentFrame();
  const nefes = 0.55 + 0.1 * Math.sin(frame / 40);
  if (aktifTema === 'kapadokya' || aktifTema === 'kiyafet') {
    // Gece mavisi: ortada sıcak altın ışık, yavaş düşen kar, ara ara kar tanesi ve altın yıldız (yalnız zemin)
    const kar = Array.from({length: 56}).map((_, i) => {
      const x = (i * 197 + Math.sin(frame / 55 + i) * 22) % 1080;
      const hiz = 0.35 + ((i * 37) % 10) / 16;
      const y = ((i * 263 + frame * hiz * 2) % 2040) - 60;
      const r = 1.5 + ((i * 13) % 5);
      return {x, y, r, tur: i % 9 === 0 ? 'tane' : i % 7 === 0 ? 'yildiz' : 'nokta'};
    });
    const tane = (x: number, y: number, r: number, key: number, op: number) => (
      <g key={key} transform={`translate(${x} ${y}) rotate(${frame * 0.4 + key * 20})`} stroke="#DCE6FF" strokeWidth={2.2} opacity={op} strokeLinecap="round">
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <line x1={-r * 4} y1={0} x2={r * 4} y2={0} />
            <line x1={r * 2.6} y1={0} x2={r * 3.6} y2={-r} />
            <line x1={r * 2.6} y1={0} x2={r * 3.6} y2={r} />
            <line x1={-r * 2.6} y1={0} x2={-r * 3.6} y2={-r} />
            <line x1={-r * 2.6} y1={0} x2={-r * 3.6} y2={r} />
          </g>
        ))}
      </g>
    );
    return (
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 52%, rgba(245,196,81,${nefes * 0.16}) 0%, rgba(245,196,81,0) 40%), radial-gradient(circle at 50% -10%, rgba(90,140,230,0.35) 0%, rgba(90,140,230,0) 50%), linear-gradient(180deg, ${C.bg1} 0%, ${C.bg2} 100%)`,
        }}
      >
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {kar.map((k, i) =>
            k.tur === 'tane' ? (
              tane(k.x, k.y, 3 + (i % 4), i, 0.35)
            ) : k.tur === 'yildiz' ? (
              <path
                key={i}
                d={`M ${k.x} ${k.y - k.r * 3} L ${k.x + k.r * 0.7} ${k.y - k.r * 0.7} L ${k.x + k.r * 3} ${k.y} L ${k.x + k.r * 0.7} ${k.y + k.r * 0.7} L ${k.x} ${k.y + k.r * 3} L ${k.x - k.r * 0.7} ${k.y + k.r * 0.7} L ${k.x - k.r * 3} ${k.y} L ${k.x - k.r * 0.7} ${k.y - k.r * 0.7} Z`}
                fill="#F5C451"
                opacity={0.3 + 0.35 * Math.sin(frame / 7 + i)}
              />
            ) : (
              <circle key={i} cx={k.x} cy={k.y} r={k.r} fill="#FFFFFF" opacity={0.22 + 0.12 * ((i * 7) % 3)} />
            ),
          )}
        </svg>
      </AbsoluteFill>
    );
  }
  if (aktifTema === 'gece') {
    // Gece: koyu mor → bordo, yavaş düşen beyaz kar, altın yıldız parıltıları (yalnız zemin)
    const kar = Array.from({length: 46}).map((_, i) => {
      const x = (i * 197 + Math.sin(frame / 50 + i) * 18) % 1080;
      const hiz = 0.5 + ((i * 37) % 10) / 12;
      const y = ((i * 263 + frame * hiz * 2) % 2040) - 60;
      const r = 2 + ((i * 13) % 5);
      return {x, y, r, yildiz: i % 6 === 0};
    });
    return (
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 46%, rgba(245,196,81,${nefes * 0.22}) 0%, rgba(245,196,81,0) 42%), radial-gradient(circle at 100% 0%, rgba(255,61,99,0.35) 0%, rgba(255,61,99,0) 45%), linear-gradient(180deg, ${C.bg1} 0%, ${C.bg2} 100%)`,
        }}
      >
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {kar.map((k, i) =>
            k.yildiz ? (
              <path
                key={i}
                d={`M ${k.x} ${k.y - k.r * 3} L ${k.x + k.r * 0.7} ${k.y - k.r * 0.7} L ${k.x + k.r * 3} ${k.y} L ${k.x + k.r * 0.7} ${k.y + k.r * 0.7} L ${k.x} ${k.y + k.r * 3} L ${k.x - k.r * 0.7} ${k.y + k.r * 0.7} L ${k.x - k.r * 3} ${k.y} L ${k.x - k.r * 0.7} ${k.y - k.r * 0.7} Z`}
                fill="#F5C451"
                opacity={0.35 + 0.35 * Math.sin(frame / 7 + i)}
              />
            ) : (
              <circle key={i} cx={k.x} cy={k.y} r={k.r} fill="#FFFFFF" opacity={0.28} />
            ),
          )}
        </svg>
      </AbsoluteFill>
    );
  }
  if (aktifTema === 'yilbasi') {
    // Kırmızı köşe ışıkları + yavaş düşen kar taneleri + altın parıltılar (yalnız zemin; yazı/rakam yok)
    const kar = Array.from({length: 34}).map((_, i) => {
      const x = (i * 197) % 1080;
      const hiz = 0.6 + ((i * 37) % 10) / 10;
      const y = ((i * 263 + frame * hiz * 2) % 2040) - 60;
      const r = 3 + ((i * 13) % 6);
      const alt = i % 5 === 0;
      return {x, y, r, alt};
    });
    return (
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 96% 2%, rgba(200,16,46,${nefes * 0.95}) 0%, rgba(200,16,46,0) 44%), radial-gradient(circle at 0% 100%, rgba(158,11,31,0.45) 0%, rgba(158,11,31,0) 40%), linear-gradient(180deg, ${C.bg1} 0%, ${C.bg2} 100%)`,
        }}
      >
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {kar.map((k, i) =>
            k.alt ? (
              <path
                key={i}
                d={`M ${k.x} ${k.y - k.r * 2} L ${k.x + k.r * 0.6} ${k.y - k.r * 0.6} L ${k.x + k.r * 2} ${k.y} L ${k.x + k.r * 0.6} ${k.y + k.r * 0.6} L ${k.x} ${k.y + k.r * 2} L ${k.x - k.r * 0.6} ${k.y + k.r * 0.6} L ${k.x - k.r * 2} ${k.y} L ${k.x - k.r * 0.6} ${k.y - k.r * 0.6} Z`}
                fill="#D4A72C"
                opacity={0.35 + 0.25 * Math.sin(frame / 8 + i)}
              />
            ) : (
              <circle key={i} cx={k.x} cy={k.y} r={k.r} fill="#C8102E" opacity={0.13} />
            ),
          )}
        </svg>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 92% 6%, rgba(255,150,80,${nefes}) 0%, rgba(255,150,80,0) 46%), linear-gradient(180deg, ${C.bg1} 0%, ${C.bg2} 100%)`,
      }}
    />
  );
};

export const Ust: React.FC<{top?: number}> = ({top = 178}) => (
  <div style={{position: 'absolute', left: 80, top, display: 'flex', alignItems: 'center', gap: 18}}>
    <Logo s={58} />
    <div>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.ink}}>AI SaaSavran</div>
      <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 20, color: C.muted}}>aisaasavran.com</div>
    </div>
  </div>
);

export const Etiket: React.FC<{children: React.ReactNode; renk?: string; frame: number}> = ({children, renk = C.orange, frame}) => (
  <div
    style={{
      display: 'inline-block',
      background: renk,
      color: '#fff',
      fontWeight: 700,
      fontSize: 28,
      padding: '8px 20px',
      borderRadius: 40,
      scale: zipla(frame, 0, 10, 0.6),
    }}
  >
    {children}
  </div>
);

export const Baslik: React.FC<{children: React.ReactNode; boy?: number; frame: number; gecikme?: number}> = ({children, boy = 68, frame, gecikme = 3}) => (
  <div
    style={{
      fontWeight: 800,
      fontSize: boy,
      lineHeight: 1.08,
      letterSpacing: -1.5,
      marginTop: 22,
      opacity: ac(frame, gecikme, 12),
      translate: `0px ${(1 - ac(frame, gecikme, 12)) * 24}px`,
    }}
  >
    {children}
  </div>
);

export const Alt: React.FC<{children: React.ReactNode; frame: number; gecikme?: number}> = ({children, frame, gecikme = 8}) => (
  <div style={{fontWeight: 600, fontSize: 30, color: C.muted, marginTop: 14, lineHeight: 1.3, opacity: ac(frame, gecikme, 12)}}>{children}</div>
);
