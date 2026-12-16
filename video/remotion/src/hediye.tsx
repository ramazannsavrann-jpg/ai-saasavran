// Hediye Short'u sahneleri (16 Aralık): sohbet balonlu açılış, hediye kutulu geri sayım, 1 numaranın açılışı.
// Her açılış seslendirmede marka adının söylendiği ana bağlanır (kelimeAn). Ses yoksa sahneye yayılır.
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {Highlight} from '@remotion/rough-notation';
import {Baslik, C, Etiket, FONT, MOTOR_RENK, Sayac, ac, cumleBas, kelimeAn, temaAdi, useAn, zipla} from './ortak';

type P = {i: number};
const kis = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ilkKelime = (s: string) => String(s).split(/\s+/)[0];
// Altın/beyaz zemin üstündeki koyu yazı: temaya göre (gece: mor, kapadokya: lacivert)
const koyuRenk = () => (temaAdi() === 'kapadokya' ? '#0B1A3A' : '#2B0E3F');

// ---------- Hediye kutusu (SVG). acik: 0 kapalı → 1 kapak uçtu. salla: derece ----------
export const Kutu: React.FC<{w: number; acik: number; salla?: number; govde?: string; serit?: string; yazi?: string}> = ({
  w,
  acik,
  salla = 0,
  govde = '#D3193F',
  serit = '#F5C451',
  yazi,
}) => {
  const h = w * 0.66;
  const kh = w * 0.15;
  const ust = w * 0.42; // fiyonk + kapak payı
  const kx = interpolate(acik, [0, 1], [0, -w * 0.55]);
  const ky = interpolate(acik, [0, 1], [0, -w * 0.62]);
  const kr = interpolate(acik, [0, 1], [0, -28]);
  return (
    <svg width={w * 1.9} height={h + kh + ust + 30} viewBox={`${-w * 0.45} ${-ust} ${w * 1.9} ${h + kh + ust + 30}`} style={{overflow: 'visible', rotate: `${salla}deg`, transformOrigin: '50% 90%'}}>
      <defs>
        <linearGradient id="kg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={govde} />
          <stop offset="1" stopColor="#7A0A24" />
        </linearGradient>
      </defs>
      <ellipse cx={w / 2} cy={kh + h + 12} rx={w * 0.55} ry={14} fill="rgba(0,0,0,0.35)" />
      {/* gövde */}
      <rect x={0} y={kh} width={w} height={h} rx={10} fill="url(#kg)" />
      <rect x={w / 2 - w * 0.07} y={kh} width={w * 0.14} height={h} fill={serit} />
      <rect x={0} y={kh} width={w} height={10} fill="rgba(0,0,0,0.25)" />
      {yazi ? (
        <text x={w * 0.2} y={kh + h * 0.62} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={w * 0.26} fill="#FFF7F0">
          {yazi}
        </text>
      ) : null}
      {/* kapak + fiyonk */}
      <g style={{transform: `translate(${kx}px, ${ky}px) rotate(${kr}deg)`, transformOrigin: `${w / 2}px ${kh}px`, opacity: interpolate(acik, [0.6, 1], [1, 0], kis)}}>
        <rect x={-w * 0.06} y={0} width={w * 1.12} height={kh} rx={8} fill={govde} />
        <rect x={w / 2 - w * 0.08} y={0} width={w * 0.16} height={kh} fill={serit} />
        <ellipse cx={w / 2 - w * 0.17} cy={-w * 0.07} rx={w * 0.17} ry={w * 0.09} fill="none" stroke={serit} strokeWidth={w * 0.06} transform={`rotate(-18 ${w / 2 - w * 0.17} ${-w * 0.07})`} />
        <ellipse cx={w / 2 + w * 0.17} cy={-w * 0.07} rx={w * 0.17} ry={w * 0.09} fill="none" stroke={serit} strokeWidth={w * 0.06} transform={`rotate(18 ${w / 2 + w * 0.17} ${-w * 0.07})`} />
        <circle cx={w / 2} cy={-w * 0.02} r={w * 0.06} fill={serit} />
      </g>
    </svg>
  );
};


// ---------- Kapadokya: karlı peribacaları + numaralı sıcak hava balonu (SVG) ----------
// Kutu ile aynı ölçü ve yerleşim (yerine geçer). acik: 0 balon aşağıda → 1 yükseldi ve parladı. salla: derece
const Peribacasi: React.FC<{x: number; zemin: number; b: number; h: number; ton?: number; id: string}> = ({x, zemin, b, h, ton = 0, id}) => {
  const tepe = zemin - h;
  const govde = `M ${x - b} ${zemin} C ${x - b * 0.7} ${zemin - h * 0.35}, ${x - b * 0.32} ${tepe + h * 0.35}, ${x - b * 0.22} ${tepe + b * 0.12} L ${x + b * 0.22} ${tepe + b * 0.12} C ${x + b * 0.32} ${tepe + h * 0.35}, ${x + b * 0.7} ${zemin - h * 0.35}, ${x + b} ${zemin} Z`;
  const pencere = [
    [x - b * 0.28, zemin - h * 0.3],
    [x + b * 0.22, zemin - h * 0.42],
    [x - b * 0.05, zemin - h * 0.62],
  ];
  return (
    <g opacity={1 - ton * 0.35}>
      <defs>
        <linearGradient id={`pg${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={ton ? '#6F5A4E' : '#D8B48C'} />
          <stop offset="0.55" stopColor={ton ? '#5A4A44' : '#B98E68'} />
          <stop offset="1" stopColor={ton ? '#3E3440' : '#7E5C47'} />
        </linearGradient>
      </defs>
      <path d={govde} fill={`url(#pg${id})`} />
      {/* karlı şapka */}
      <ellipse cx={x} cy={tepe + b * 0.08} rx={b * 0.42} ry={b * 0.17} fill={ton ? '#7C6A62' : '#9A7457'} />
      <path d={`M ${x - b * 0.44} ${tepe + b * 0.06} Q ${x} ${tepe - b * 0.26} ${x + b * 0.44} ${tepe + b * 0.06} Q ${x} ${tepe - b * 0.02} ${x - b * 0.44} ${tepe + b * 0.06} Z`} fill="#F4F8FF" />
      {!ton
        ? pencere.map(([px, py], j) => (
            <g key={j}>
              <circle cx={px} cy={py} r={b * 0.2} fill="#FFC85A" opacity={0.25} />
              <path d={`M ${px - b * 0.07} ${py + b * 0.09} L ${px - b * 0.07} ${py - b * 0.02} Q ${px} ${py - b * 0.11} ${px + b * 0.07} ${py - b * 0.02} L ${px + b * 0.07} ${py + b * 0.09} Z`} fill="#FFD27A" />
            </g>
          ))
        : null}
    </g>
  );
};

const Agac: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g>
    <path d={`M ${x} ${y - s * 1.3} L ${x + s * 0.45} ${y - s * 0.6} L ${x - s * 0.45} ${y - s * 0.6} Z`} fill="#1F5E45" />
    <path d={`M ${x} ${y - s * 0.95} L ${x + s * 0.6} ${y - s * 0.1} L ${x - s * 0.6} ${y - s * 0.1} Z`} fill="#17503A" />
    <path d={`M ${x - s * 0.3} ${y - s * 0.62} Q ${x} ${y - s * 0.75} ${x + s * 0.3} ${y - s * 0.62}`} stroke="#F4F8FF" strokeWidth={s * 0.08} fill="none" />
    <rect x={x - s * 0.07} y={y - s * 0.12} width={s * 0.14} height={s * 0.16} fill="#4A3324" />
  </g>
);

export const Balon: React.FC<{w: number; acik: number; salla?: number; yazi?: string; frame: number; altin?: boolean}> = ({w, acik, salla = 0, yazi, frame, altin = false}) => {
  const h = w * 0.66;
  const kh = w * 0.15;
  const ust = w * 0.42;
  const zemin = kh + h;
  const R = w * 0.27;
  // Balon: zemin arkasından yükselir
  const by = interpolate(acik, [0, 1], [zemin - R * 0.9, zemin - R * 2.05], {...kis, easing: Easing.out(Easing.cubic)}) + Math.sin(frame / 18) * w * 0.012;
  const bx = w / 2;
  const serit = altin ? ['#E0A82E', '#C8102E', '#F5C451', '#1E7B4F'] : ['#C8102E', '#F5C451', '#1E7B4F', '#F5C451'];
  const zarf = `M ${bx} ${by + R * 1.18} C ${bx - R * 0.5} ${by + R * 0.95}, ${bx - R * 1.05} ${by + R * 0.4}, ${bx - R} ${by - R * 0.15} C ${bx - R * 0.95} ${by - R * 0.85}, ${bx - R * 0.45} ${by - R * 1.12}, ${bx} ${by - R * 1.12} C ${bx + R * 0.45} ${by - R * 1.12}, ${bx + R * 0.95} ${by - R * 0.85}, ${bx + R} ${by - R * 0.15} C ${bx + R * 1.05} ${by + R * 0.4}, ${bx + R * 0.5} ${by + R * 0.95}, ${bx} ${by + R * 1.18} Z`;
  const sepetY = by + R * 1.42;
  const isik = interpolate(acik, [0.4, 1], [0, 1], kis);
  // ışık zinciri noktaları (iki peribacası arası)
  const zincir = (x1: number, y1: number, x2: number, y2: number, n: number, k: string) =>
    Array.from({length: n}).map((_, j) => {
      const t = j / (n - 1);
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * w * 0.06;
      return <circle key={`${k}${j}`} cx={x} cy={y} r={w * 0.011} fill="#FFE08A" opacity={0.55 + 0.45 * Math.sin(frame / 5 + j * 1.7)} />;
    });
  const kucuk = (x: number, y: number, s: number, renk: string, j: number) => {
    const yy = y + Math.sin(frame / 22 + j) * w * 0.02;
    return (
      <g key={j} opacity={0.9}>
        <ellipse cx={x} cy={yy} rx={s * 0.8} ry={s} fill={renk} />
        <path d={`M ${x - s * 0.25} ${yy - s} L ${x - s * 0.25} ${yy + s * 0.95} M ${x + s * 0.25} ${yy - s} L ${x + s * 0.25} ${yy + s * 0.95}`} stroke="#F5C451" strokeWidth={s * 0.18} />
        <rect x={x - s * 0.22} y={yy + s * 1.2} width={s * 0.44} height={s * 0.32} rx={s * 0.06} fill="#7A5230" />
      </g>
    );
  };
  return (
    <svg width={w * 1.9} height={h + kh + ust + 30} viewBox={`${-w * 0.45} ${-ust} ${w * 1.9} ${h + kh + ust + 30}`} style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id="bparilti">
          <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#F5C451" stopOpacity="0" />
        </radialGradient>
        <clipPath id="bzarf">
          <path d={zarf} />
        </clipPath>
        <radialGradient id="bgolge" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      {/* arka küçük balonlar */}
      {kucuk(-w * 0.18, -ust * 0.55, w * 0.07, '#C8102E', 1)}
      {kucuk(w * 1.2, -ust * 0.35, w * 0.06, '#E0A82E', 2)}
      {/* arka sıra peribacaları (soluk) */}
      <Peribacasi x={w * 0.25} zemin={zemin} b={w * 0.16} h={w * 0.46} ton={1} id="a1" />
      <Peribacasi x={w * 0.78} zemin={zemin} b={w * 0.15} h={w * 0.42} ton={1} id="a2" />
      {/* balonun ışığı */}
      <circle cx={bx} cy={by} r={R * 2.2 * (0.6 + 0.4 * isik)} fill="url(#bparilti)" opacity={0.35 + 0.65 * isik} />
      {/* balon */}
      <g style={{transform: `rotate(${salla}deg)`, transformOrigin: `${bx}px ${sepetY}px`}}>
        <g clipPath="url(#bzarf)">
          {Array.from({length: 8}).map((_, j) => (
            <rect key={j} x={bx - R * 1.1 + (j * R * 2.2) / 8} y={by - R * 1.2} width={(R * 2.2) / 8 + 1} height={R * 2.5} fill={serit[j % serit.length]} />
          ))}
          <rect x={bx - R * 1.1} y={by + R * 0.55} width={R * 2.2} height={R * 0.12} fill="#F5C451" />
          <path d={zarf} fill="url(#bgolge)" />
        </g>
        <path d={`M ${bx - R * 0.22} ${by + R * 1.12} L ${bx - R * 0.16} ${sepetY} M ${bx + R * 0.22} ${by + R * 1.12} L ${bx + R * 0.16} ${sepetY}`} stroke="#5A3A22" strokeWidth={w * 0.008} />
        <rect x={bx - R * 0.2} y={sepetY} width={R * 0.4} height={R * 0.28} rx={R * 0.05} fill="#8A5A30" />
        {yazi ? (
          <g>
            <circle cx={bx} cy={by - R * 0.12} r={R * 0.5} fill="#FFF7E0" opacity={0.92} />
            <text x={bx} y={by - R * 0.12 + R * 0.24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={R * 0.7} fill={altin ? '#C8102E' : '#0B1A3A'}>
              {yazi}
            </text>
          </g>
        ) : null}
      </g>
      {/* ön sıra peribacaları, ışık zinciri, ağaçlar, karlı zemin */}
      <Peribacasi x={-w * 0.18} zemin={zemin + w * 0.02} b={w * 0.22} h={w * 0.62} id="o1" />
      <Peribacasi x={w * 0.1} zemin={zemin + w * 0.03} b={w * 0.15} h={w * 0.4} id="o2" />
      <Peribacasi x={w * 0.92} zemin={zemin + w * 0.03} b={w * 0.16} h={w * 0.44} id="o3" />
      <Peribacasi x={w * 1.2} zemin={zemin + w * 0.02} b={w * 0.22} h={w * 0.6} id="o4" />
      {zincir(-w * 0.12, zemin - w * 0.42, w * 0.1, zemin - w * 0.3, 9, 's')}
      {zincir(w * 0.92, zemin - w * 0.32, w * 1.16, zemin - w * 0.42, 9, 'g')}
      <path d={`M ${-w * 0.45} ${zemin + w * 0.02} Q ${w * 0.1} ${zemin - w * 0.06} ${w / 2} ${zemin + w * 0.02} Q ${w * 0.9} ${zemin + w * 0.09} ${w * 1.45} ${zemin} L ${w * 1.45} ${zemin + w * 0.12} Q ${w / 2} ${zemin + w * 0.2} ${-w * 0.45} ${zemin + w * 0.12} Z`} fill="#EEF3FF" />
      <Agac x={-w * 0.36} y={zemin + w * 0.06} s={w * 0.13} />
      <Agac x={w * 0.3} y={zemin + w * 0.05} s={w * 0.1} />
      <Agac x={w * 1.36} y={zemin + w * 0.06} s={w * 0.14} />
    </svg>
  );
};

// Sahnedeki görsel: ayar.rm.gorsel === 'balon' → Kapadokya balonu, yoksa hediye kutusu
const Gorsel: React.FC<{w: number; acik: number; salla?: number; yazi?: string; frame: number; altin?: boolean}> = ({w, acik, salla, yazi, frame, altin}) =>
  temaAdi() === 'kapadokya' ? <Balon w={w} acik={acik} salla={(salla ?? 0) * 0.5} yazi={yazi} frame={frame} altin={altin} /> : altin ? <Kutu w={w} acik={acik} salla={salla} govde="#E0A82E" serit="#D3193F" yazi={yazi} /> : <Kutu w={w} acik={acik} salla={salla} yazi={yazi} />;

// Kutudan yayılan ışık
const Isik: React.FC<{p: number; boy: number; frame: number}> = ({p, boy, frame}) => (
  <svg width={boy} height={boy} viewBox="-100 -100 200 200" style={{position: 'absolute', opacity: p, scale: 0.4 + 0.6 * p, rotate: `${frame * 0.6}deg`}}>
    <defs>
      <radialGradient id="ig">
        <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.95" />
        <stop offset="1" stopColor="#F5C451" stopOpacity="0" />
      </radialGradient>
    </defs>
    {temaAdi() === 'kapadokya'
      ? null
      : Array.from({length: 12}).map((_, j) => <path key={j} d="M 0 0 L -9 -100 L 9 -100 Z" fill="#F5C451" opacity={0.22} transform={`rotate(${j * 30})`} />)}
    <circle r={62} fill="url(#ig)" />
  </svg>
);

// Konfeti patlaması (bas karesinden itibaren, yerçekimli)
const Konfeti: React.FC<{frame: number; bas: number; x: number; y: number}> = ({frame, bas, x, y}) => {
  const t = frame - bas;
  if (t < 0 || t > 70) return null;
  const renk = ['#F5C451', '#FF3D63', '#7FD4FF', '#FFFFFF', '#9BE58A'];
  return (
    <svg width={800} height={880} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {Array.from({length: 48}).map((_, j) => {
        const a = ((j * 137) % 360) * (Math.PI / 180);
        const hiz = 9 + ((j * 53) % 9);
        const px = x + Math.cos(a) * hiz * t * 0.9;
        const py = y - Math.abs(Math.sin(a)) * hiz * t * 1.1 + 0.32 * t * t;
        return <rect key={j} x={px} y={py} width={12} height={20} rx={3} fill={renk[j % renk.length]} opacity={interpolate(t, [45, 70], [1, 0], kis)} transform={`rotate(${t * (8 + (j % 7))} ${px} ${py})`} />;
      })}
    </svg>
  );
};

// "**Marka**" işaretli yazıyı parçalara böler
const Zengin: React.FC<{yazi: string; p: number}> = ({yazi, p}) => (
  <>
    {String(yazi)
      .split(/\*\*(.+?)\*\*/)
      .map((parca, j) =>
        j % 2 ? (
          <span key={j} style={{fontWeight: 900, background: `rgba(${C.rgbHl},${0.9 * p})`, borderRadius: 8, padding: '0 6px'}}>
            {parca}
          </span>
        ) : (
          <span key={j}>{parca}</span>
        ),
      )}
  </>
);

// ---------------- 1) Sohbet açılışı ----------------
export const SSohbet: React.FC<P> = ({i}) => {
  const {frame, an, v, fps} = useAn(i);
  const T = v.ayar.t;
  const g = v.gruplar[i];
  const bubbles = v.ayar.sohbet as [string, string][];
  const sonSn = v.bas[i + 1] ?? v.sure;
  const hook: string = T.hook;
  const vurgu: string = v.ayar.rm.baslik_vurgu ?? '';
  const [once, sonra] = vurgu && hook.includes(vurgu) ? hook.split(vurgu) : [hook, ''];
  const soru: string = T.soru;
  const yazBas = 8;
  const yazSon = yazBas + Math.min(28, soru.length * 0.6);
  const gorunen = Math.round(interpolate(frame, [yazBas, yazSon], [0, soru.length], kis));
  // Her cevap balonu: içindeki ilk markanın söylendiği an (yoksa sahneye yayılır)
  const ikinciCumle = cumleBas(v, g[Math.min(1, g.length - 1)]);
  const anlar: number[] = [];
  bubbles.forEach(([, yazi], j) => {
    const marka = (String(yazi).match(/\*\*(.+?)\*\*/) ?? [])[1];
    const yedek = ikinciCumle + ((sonSn - ikinciCumle - 1) * j) / Math.max(1, bubbles.length);
    const once = anlar.length ? anlar[anlar.length - 1] / fps + v.bas[i] + 0.6 : 0;
    const t = marka ? kelimeAn(v, i, ilkKelime(marka), yedek, once) : yedek;
    anlar.push(Math.max(an(t) - 8, yazSon + 6 + j * 4));
  });
  return (
    <>
      {T.rozet ? (
        <div
          style={{
            display: 'inline-block',
            border: `3px solid ${C.gold}`,
            color: C.gold,
            background: 'rgba(8,20,48,0.6)',
            fontWeight: 800,
            fontSize: 30,
            padding: '6px 24px',
            borderRadius: 40,
            boxShadow: '0 0 22px rgba(245,196,81,0.45)',
            scale: zipla(frame, 0, 10, 0.6),
          }}
        >
          ✦ {T.rozet}
        </div>
      ) : null}
      <Baslik boy={66} frame={frame} gecikme={0}>
        {once}
        {vurgu ? (
          <Highlight color={`rgba(${C.rgbVurgu},0.45)`} progress={ac(frame, 10, 14)}>
            {vurgu}
          </Highlight>
        ) : null}
        {sonra}
      </Baslik>
      <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: 34}}>
        <div
          style={{
            maxWidth: 640,
            background: C.gold,
            color: koyuRenk(),
            borderRadius: '34px 34px 8px 34px',
            padding: '20px 28px',
            fontSize: 36,
            fontWeight: 800,
            lineHeight: 1.22,
            opacity: ac(frame, 4, 8),
            scale: zipla(frame, 4, 10, 0.6),
            transformOrigin: '100% 100%',
          }}
        >
          {soru.slice(0, gorunen)}
          <span style={{opacity: gorunen < soru.length ? 1 : 0}}>|</span>
        </div>
      </div>
      <div style={{fontSize: 22, fontWeight: 600, color: C.muted, textAlign: 'right', marginTop: 8, opacity: ac(frame, yazSon, 8)}}>{T.soru_alt}</div>
      <div style={{marginTop: 10}}>
        {bubbles.map(([motor, yazi], j) => {
          const b = anlar[j];
          const yaziyor = frame >= b - 14 && frame < b;
          const p = ac(frame, b, 10);
          return (
            <div key={j} style={{position: 'relative', marginTop: 18, minHeight: 60}}>
              {yaziyor ? (
                <div style={{display: 'inline-flex', gap: 10, background: '#fff', borderRadius: 30, padding: '20px 26px'}}>
                  {[0, 1, 2].map((d) => (
                    <div key={d} style={{width: 14, height: 14, borderRadius: 7, background: '#9A8AA6', translate: `0px ${-8 * Math.max(0, Math.sin((frame + d * 4) / 3))}px`}} />
                  ))}
                </div>
              ) : null}
              <div
                style={{
                  display: frame >= b ? 'block' : 'none',
                  maxWidth: 700,
                  background: '#fff',
                  color: koyuRenk(),
                  borderRadius: '8px 34px 34px 34px',
                  padding: '16px 26px 20px',
                  opacity: p,
                  scale: zipla(frame, b, 10, 0.7),
                  transformOrigin: '0% 0%',
                }}
              >
                <div style={{fontSize: 22, fontWeight: 800, color: MOTOR_RENK[motor] ?? C.orange, letterSpacing: 0.5}}>{motor}</div>
                <div style={{fontSize: 33, fontWeight: 600, lineHeight: 1.25, marginTop: 4}}>
                  <Zengin yazi={yazi} p={ac(frame, b + 6, 10)} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

// ---------------- 2) Geri sayım: kutular 5 → 2 ----------------
export const SKutular: React.FC<P> = ({i}) => {
  const {frame, an, v} = useAn(i);
  const T = v.ayar.t;
  const g = v.gruplar[i];
  const liste = v.ayar.geri as [number, string, number][]; // [sıra, marka, sayı] 5'ten 2'ye
  const toplam: number = v.ayar.rm.toplam;
  const sonSn = v.bas[i + 1] ?? v.sure;
  const ilkCumle = cumleBas(v, g[Math.min(1, g.length - 1)]);
  // Açılış anları (kare): marka adı söylenirken
  const ac_: number[] = [];
  liste.forEach(([, ad], j) => {
    const yedek = ilkCumle + 0.6 + ((sonSn - ilkCumle - 1.6) * j) / liste.length;
    const sonra = ac_.length ? (ac_[ac_.length - 1] + 6) / 30 + v.bas[i] : ilkCumle - 0.3;
    ac_.push(Math.max(an(kelimeAn(v, i, ilkKelime(ad), yedek, sonra)) - 6, 30 + j * 26));
  });
  // Instagram kartı son kareden 8 kare önce alınır: orada son marka da yerine oturmuş olsun
  const son = an(sonSn) - (v.sabit != null ? 26 : 14);
  // Kutu j'nin geldiği an; marka j'nin listeye uçtuğu an = kutu j+1'in geldiği an
  const gel = ac_.map((o, j) => (j === 0 ? Math.max(8, o - 26) : Math.max(ac_[j - 1] + 22, o - 20)));
  const uc = ac_.map((_, j) => (j + 1 < ac_.length ? gel[j + 1] : son));
  const satirY = (sira: number) => 214 + (sira - 2) * 70;
  const KUTU_W = 270;
  const kutuX = 400 - KUTU_W / 2;
  const kutuY = temaAdi() === 'kapadokya' ? 570 : 600;
  return (
    <>
      <Etiket frame={frame} renk={C.orange}>
        {T.geri_etiket}
      </Etiket>
      <Baslik frame={frame} boy={56} gecikme={2}>
        {T.geri_baslik}
      </Baslik>
      {/* liste iskeleti: 2..5 boş satırlar */}
      {liste.map(([sira], j) => (
        <div
          key={`s${sira}`}
          style={{
            position: 'absolute',
            left: 0,
            top: satirY(sira) - 4,
            width: 800,
            height: 60,
            borderRadius: 18,
            background: 'rgba(255,255,255,0.08)',
            border: '2px dashed rgba(255,255,255,0.18)',
            opacity: ac(frame, 6 + j * 2, 8) * (1 - ac(frame, uc[j], 8)),
          }}
        />
      ))}
      {/* sıra rozetleri + sayı (satıra yerleşince) */}
      {liste.map(([sira, , n], j) => {
        const yer = ac(frame, uc[j] + 6, 8);
        return (
          <div key={`r${sira}`} style={{position: 'absolute', left: 0, top: satirY(sira), width: 800, height: 52, display: 'flex', alignItems: 'center'}}>
            <div style={{width: 52, height: 52, borderRadius: 26, background: C.gold, color: koyuRenk(), fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ac(frame, 6 + j * 2, 8)}}>
              {sira}
            </div>
            <div style={{flex: 1}} />
            <div style={{fontSize: 34, fontWeight: 800, color: C.ink, opacity: yer}}>
              {n}
              <span style={{fontSize: 22, color: C.muted, fontWeight: 600}}>/{toplam}</span>
            </div>
          </div>
        );
      })}
      {/* kutular */}
      {liste.map(([sira], j) => {
        if (frame < gel[j] || frame > uc[j] + 12) return null;
        const geldi = zipla(frame, gel[j], 12, 0.2, 1.6);
        const gitti = ac(frame, uc[j], 10);
        const acik = interpolate(frame, [ac_[j], ac_[j] + 9], [0, 1], {...kis, easing: Easing.out(Easing.cubic)});
        const titre = frame > gel[j] + 8 && frame < ac_[j] ? 4 * Math.sin(frame * 1.7) * interpolate(frame, [gel[j] + 8, ac_[j]], [0.3, 1], kis) : 0;
        return (
          <div key={`k${sira}`} style={{position: 'absolute', left: kutuX - KUTU_W * 0.45, top: kutuY - KUTU_W * 0.42, scale: geldi, opacity: 1 - gitti, translate: `0px ${gitti * 120}px`}}>
            <div style={{position: 'absolute', left: KUTU_W * 0.45 + KUTU_W / 2 - 260, top: -160, width: 520, height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Isik p={acik} boy={520} frame={frame} />
            </div>
            <Gorsel w={KUTU_W} acik={acik} salla={titre} yazi={String(sira)} frame={frame} />
          </div>
        );
      })}
      {/* markalar: kutudan yükselir, sonra listedeki satırına uçar */}
      {liste.map(([sira, ad, n], j) => {
        if (frame < ac_[j]) return null;
        const yuksel = interpolate(frame, [ac_[j] + 2, ac_[j] + 16], [0, 1], {...kis, easing: Easing.out(Easing.back(1.4))});
        const ucus = interpolate(frame, [uc[j], uc[j] + 12], [0, 1], {...kis, easing: Easing.inOut(Easing.cubic)});
        const yy = interpolate(yuksel, [0, 1], [kutuY + 40, kutuY - 150]);
        const y = interpolate(ucus, [0, 1], [yy, satirY(sira) - 6]);
        const x = interpolate(ucus, [0, 1], [400, 72]);
        const boy = interpolate(ucus, [0, 1], [78, 42]);
        const kay = interpolate(ucus, [0, 1], [50, 0]);
        return (
          <React.Fragment key={`m${sira}`}>
            <div
              style={{
                position: 'absolute',
                left: x,
                top: y,
                translate: `-${kay}% 0px`,
                fontSize: boy,
                fontWeight: 900,
                color: ucus > 0.5 ? C.ink : C.hl,
                whiteSpace: 'nowrap',
                textShadow: ucus < 1 ? '0 6px 30px rgba(0,0,0,0.45)' : 'none',
                opacity: interpolate(frame, [ac_[j] + 1, ac_[j] + 5], [0, 1], kis),
                scale: interpolate(yuksel, [0, 1], [0.5, 1]),
              }}
            >
              {ad}
            </div>
            <div
              style={{
                position: 'absolute',
                left: 400,
                top: kutuY - 56,
                translate: '-50% 0px',
                fontSize: 30,
                fontWeight: 800,
                color: koyuRenk(),
                background: C.gold,
                borderRadius: 30,
                padding: '6px 22px',
                opacity: ac(frame, ac_[j] + 12, 6) * (1 - ac(frame, uc[j], 6)),
                whiteSpace: 'nowrap',
              }}
            >
              <Sayac deger={n} bas={ac_[j] + 12} sure={12} frame={frame} /> / {toplam} {T.geri_cevap}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: 0, top: 840, width: 800, textAlign: 'center', fontSize: 22, fontWeight: 600, color: C.muted, opacity: ac(frame, 12, 10)}}>{v.ayar.footer}</div>
    </>
  );
};

// ---------------- 3) 1 numara: büyük altın kutu ----------------
export const SBirinci: React.FC<P> = ({i}) => {
  const {frame, an, v} = useAn(i);
  const T = v.ayar.t;
  const g = v.gruplar[i];
  const b1 = v.ayar.birinci as {ad: string; n: number; motorlar: [string, number][]};
  const toplam: number = v.ayar.rm.toplam;
  const sonSn = v.bas[i + 1] ?? v.sure;
  const o = Math.max(an(kelimeAn(v, i, ilkKelime(b1.ad), cumleBas(v, g[0]) + 1.6)) - 6, 26);
  const acik = interpolate(frame, [o, o + 10], [0, 1], {...kis, easing: Easing.out(Easing.cubic)});
  const titre = frame < o ? interpolate(frame, [6, o], [1, 7], kis) * Math.sin(frame * 1.9) : 0;
  const yuksel = interpolate(frame, [o + 3, o + 20], [0, 1], {...kis, easing: Easing.out(Easing.back(1.6))});
  const W = 380;
  const kutuY = temaAdi() === 'kapadokya' ? 425 : 470;
  const ikinci = cumleBas(v, g[Math.min(1, g.length - 1)]);
  return (
    <>
      <Etiket frame={frame} renk={C.gold}>
        <span style={{color: koyuRenk()}}>{T.bir_etiket}</span>
      </Etiket>
      <div style={{position: 'absolute', left: 400 - 330, top: kutuY - 330, width: 660, height: 660, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Isik p={acik} boy={660} frame={frame} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 400,
          top: interpolate(yuksel, [0, 1], [kutuY + 30, 150]),
          translate: '-50% 0px',
          fontSize: 104,
          fontWeight: 900,
          color: C.hl,
          whiteSpace: 'nowrap',
          textShadow: '0 8px 40px rgba(0,0,0,0.5)',
          opacity: interpolate(frame, [o + 2, o + 6], [0, 1], kis),
          scale: interpolate(yuksel, [0, 1], [0.4, 1]),
        }}
      >
        {b1.ad}
      </div>
      <div style={{position: 'absolute', left: 0, top: 290, width: 800, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.ink, opacity: ac(frame, o + 18, 8)}}>
        {T.bir_once}
        <span style={{color: C.gold, fontSize: 56, fontWeight: 900}}>
          {' '}
          <Sayac deger={b1.n} bas={o + 18} sure={16} frame={frame} />
        </span>
        <span style={{color: C.muted}}>/{toplam}</span> {T.bir_sonra}
      </div>
      <div style={{position: 'absolute', left: 400 - W * 0.95, top: kutuY - W * 0.42, translate: `0px ${(1 - zipla(frame, 0, 14, 0.4)) * 300}px`}}>
        <Gorsel w={W} acik={acik} salla={titre} yazi="1" frame={frame} altin />
      </div>
      <Konfeti frame={frame} bas={o + 2} x={400} y={kutuY + 20} />
      <div style={{position: 'absolute', left: 0, top: 760, width: 800, display: 'flex', gap: 16}}>
        {b1.motorlar.map(([m, n], j) => {
          const t = an(kelimeAn(v, i, m, ikinci + 0.5 + j * 0.9, ikinci - 0.2));
          const b = Math.max(t - 4, o + 24 + j * 4);
          return (
            <div key={m} style={{flex: 1, background: '#fff', borderRadius: 24, padding: '12px 10px', textAlign: 'center', opacity: ac(frame, b, 8), scale: zipla(frame, b, 10, 0.6)}}>
              <div style={{fontSize: 22, fontWeight: 800, color: MOTOR_RENK[m] ?? koyuRenk()}}>{m}</div>
              <div style={{fontSize: 52, fontWeight: 900, color: koyuRenk(), lineHeight: 1.05}}>
                <Sayac deger={n} bas={b} sure={12} frame={frame} />
              </div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, top: 870, width: 800, textAlign: 'center', fontSize: 24, fontWeight: 600, color: C.muted, opacity: ac(frame, an(sonSn) - 40, 10)}}>{T.bir_not}</div>
    </>
  );
};
