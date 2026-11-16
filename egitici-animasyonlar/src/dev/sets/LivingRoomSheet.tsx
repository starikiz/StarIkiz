// Oturma odası — geliştirme sayfası (contact sheet) ve kahraman görselleri.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LivingRoom, LIVING_ROOM, LivingRoomCharacterGrade, LivingRoomGroundShadow, NERMIN_CHAIR_GROUPS, NERMIN_CHAIR_SELECTOR, NerminOnSofa, frameRect, frameViewBox} from '../../sets/LivingRoom';
import type {Spot} from '../../sets/contracts';
import type {LivingRoomProps} from '../../sets/LivingRoom';
import type {CameraFrame, TimeOfDay} from '../../sets/contracts';
import {Elif} from '../../characters/Elif';
import {Nermin} from '../../characters/Nermin';
import {Hasan} from '../../characters/Hasan';
import {ensureFonts, BUNDLED_FAMILY} from '../../components/fonts';

const BG = '#0E1B2C';
const PANEL = '#15263D';
const INK = '#F4F1EA';
const INK_SOFT = 'rgba(244,241,234,0.62)';
const ACCENT = '#F2A93B';
const FONT = `"${BUNDLED_FAMILY}", Inter, system-ui, sans-serif`;
const LR = LIVING_ROOM;
const SP = LR.spots;

type Cast = 'wall' | 'wallNear' | 'heroNear' | 'sofa' | 'none' | 'all';
type SceneOpts = {
  time?: TimeOfDay;
  cast?: Cast;
  front?: boolean;
  back?: boolean;
  crack?: LivingRoomProps['crack'];
  cut?: number;
  hideForeground?: boolean;
  focus?: number;
};

const rimFor = (t: TimeOfDay) => (t === 'evening' || t === 'night' ? LR.light.rim.evening : LR.light.rim.day);

/** Karakter + zemin teması + zaman derecelendirmesi (ayakta duranlar için) */
const Actor: React.FC<{spot: Spot; time: TimeOfDay; shadow?: boolean; children: React.ReactNode}> = ({spot, time, shadow = true, children}) => (
  <g>
    {shadow && <LivingRoomGroundShadow x={spot.x} y={spot.y} scale={spot.scale} time={time} />}
    <LivingRoomCharacterGrade time={time}>{children}</LivingRoomCharacterGrade>
  </g>
);

/** Set + karakterler (sahne koordinatında 2400×2400) */
export const RoomScene: React.FC<SceneOpts> = ({time = 'day', cast = 'none', front = true, back = true, crack, cut = 0, hideForeground, focus}) => {
  const rim = rimFor(time);
  const A = (spot: Spot, el: React.ReactNode, shadow = true) => (
    <Actor spot={spot} time={time} shadow={shadow}>
      {el}
    </Actor>
  );
  return (
    <g>
      {back && <LivingRoom layer="back" time={time} crack={crack} wallCutaway={cut} focus={focus} />}
      {cast === 'wall' && (
        <>
          {A(SP.elifWall, <Elif x={SP.elifWall.x} y={SP.elifWall.y} scale={SP.elifWall.scale} pose="stand" arms="point" expr="neutral" headTurn={0.35} lookX={0.6} lookY={-0.5} seed={3} rim={rim} />)}
          {A(SP.nerminWall, <Nermin x={SP.nerminWall.x} y={SP.nerminWall.y} scale={SP.nerminWall.scale} pose="stand" flip expr="worried" arms="hands-mouth" lookX={-0.7} lookY={-0.6} headTilt={-4} seed={5} rim={rim} />)}
        </>
      )}
      {cast === 'wallNear' && (
        <>
          {A(SP.elifWall, <Elif x={SP.elifWall.x} y={SP.elifWall.y} scale={SP.elifWall.scale} pose="stand" arms="point" expr="happy" lookX={0.6} lookY={-0.5} seed={3} rim={rim} />)}
          {A(SP.nerminWallNear, <Nermin x={SP.nerminWallNear.x} y={SP.nerminWallNear.y} scale={SP.nerminWallNear.scale} pose="stand" flip expr="thinking" arms="prop" lookX={-0.6} lookY={-0.7} seed={5} rim={rim} />)}
        </>
      )}
      {cast === 'heroNear' && (
        <>
          {A(SP.elifWall, <Elif x={SP.elifWall.x} y={SP.elifWall.y} scale={SP.elifWall.scale} pose="stand" arms="point" expr="neutral" headTurn={0.35} lookX={0.6} lookY={-0.5} seed={3} rim={rim} />)}
          {A(SP.nerminWallNear, <Nermin x={SP.nerminWallNear.x} y={SP.nerminWallNear.y} scale={SP.nerminWallNear.scale} pose="stand" flip expr="worried" arms="hands-mouth" lookX={-0.6} lookY={-0.7} headTilt={-4} seed={5} rim={rim} />)}
        </>
      )}
      {cast === 'sofa' && (
        <>
          {A(SP.nerminSofa, <NerminOnSofa time={time} x={SP.nerminSofa.x} y={SP.nerminSofa.y} scale={SP.nerminSofa.scale} flip expr="worried" arms="rest" lookX={-0.8} lookY={-0.2} seed={5} rim={rim} />, false)}
          {A(SP.elifCenter, <Elif x={SP.elifCenter.x} y={SP.elifCenter.y} scale={SP.elifCenter.scale} pose="stand" arms="explain" expr="happy" lookX={0.8} seed={3} rim={rim} />)}
        </>
      )}
      {cast === 'all' && (
        <>
          {A(SP.nerminSofa, <NerminOnSofa time={time} x={SP.nerminSofa.x} y={SP.nerminSofa.y} scale={SP.nerminSofa.scale} flip expr="neutral" lookX={-0.6} seed={5} rim={rim} />, false)}
          {A(SP.elifWall, <Elif x={SP.elifWall.x} y={SP.elifWall.y} scale={SP.elifWall.scale} pose="stand" arms="point" expr="neutral" lookX={0.6} lookY={-0.5} seed={3} rim={rim} />)}
          {A(SP.guestWindow, <Hasan x={SP.guestWindow.x} y={SP.guestWindow.y} scale={SP.guestWindow.scale} pose="stand" flip arms="prop" expr="thinking" seed={7} rim={rim} />)}
        </>
      )}
      {front && <LivingRoom layer="front" time={time} hideForeground={hideForeground} />}
    </g>
  );
};

const Label: React.FC<{x: number; y: number; t: string; sub?: string; size?: number; anchor?: 'start' | 'middle'}> = ({x, y, t, sub, size = 30, anchor = 'middle'}) => (
  <g fontFamily={FONT}>
    <text x={x} y={y} textAnchor={anchor} fill={INK} fontSize={size} fontWeight={600}>
      {t}
    </text>
    {sub && (
      <text x={x} y={y + size * 0.9} textAnchor={anchor} fill={INK_SOFT} fontSize={size * 0.68}>
        {sub}
      </text>
    )}
  </g>
);

/** Kare hücre: sahnenin tamamı */
const Cell: React.FC<{x: number; y: number; s: number; label: string; sub?: string; vb?: string; children: React.ReactNode}> = ({x, y, s, label, sub, vb = '0 0 2400 2400', children}) => (
  <g>
    <rect x={x - 4} y={y - 4} width={s + 8} height={s + 8} rx={10} fill={BG} />
    <svg x={x} y={y} width={s} height={s} viewBox={vb} preserveAspectRatio="xMidYMid slice">
      {children}
    </svg>
    <Label x={x + s / 2} y={y + s + 40} t={label} sub={sub} />
  </g>
);

const Crop: React.FC<{x: number; y: number; w: number; h: number; f: CameraFrame; outW: number; outH: number; label: string; sub?: string; safe?: boolean; children: React.ReactNode}> = ({x, y, w, h, f, outW, outH, label, sub, safe, children}) => {
  const sz = LR.safe.vertical;
  return (
  <g>
    <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx={8} fill={BG} />
    <svg x={x} y={y} width={w} height={h} viewBox={frameViewBox(f, outW, outH)} preserveAspectRatio="xMidYMid slice">
      {children}
    </svg>
    {safe && (
      <rect x={x + w * sz.x0} y={y + h * sz.y0} width={w * (sz.x1 - sz.x0)} height={h * (sz.y1 - sz.y0)} fill="none" stroke="#7FE0FF" strokeOpacity={0.55} strokeWidth={2} strokeDasharray="8 6" />
    )}
    <Label x={x + w / 2} y={y + h + 34} t={label} sub={sub} size={26} />
  </g>
  );
};

/** Hücre içi etiket: sahne biriminde büyük (sayfada ≥26 px okunur), koyu zeminli */
const Tag: React.FC<{x: number; y: number; t: string; c: string; size?: number; anchor?: 'start' | 'end' | 'middle'}> = ({x, y, t, c, size = 84, anchor = 'start'}) => {
  const w = t.length * size * 0.56 + size * 0.5;
  const rx = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return (
    <g fontFamily={FONT}>
      <rect x={rx} y={y - size * 0.95} width={w} height={size * 1.25} rx={size * 0.2} fill={BG} opacity={0.86} />
      <text x={rx + size * 0.25} y={y} fill={c} fontSize={size} fontWeight={700}>
        {t}
      </text>
    </g>
  );
};

const H_COL = '#4CC38A';
const V_COL = '#DCB7FA';
const FrameOutlines: React.FC<{which: 'h' | 'v'}> = ({which}) => {
  const list = which === 'h' ? Object.entries(LR.frames.horizontal) : Object.entries(LR.frames.vertical);
  const col = which === 'h' ? H_COL : V_COL;
  return (
    <g>
      <g fill="none" strokeWidth={12}>
        {list.map(([k, f]) => {
          const r = which === 'h' ? frameRect(f, 1920, 1080) : frameRect(f, 1080, 1920);
          return <rect key={k} x={r.x} y={r.y} width={r.w} height={r.h} stroke={col} strokeDasharray={k === 'wide' ? undefined : '40 20'} />;
        })}
      </g>
      {list.map(([k, f], i) => {
        const r = which === 'h' ? frameRect(f, 1920, 1080) : frameRect(f, 1080, 1920);
        // kısa kod (Y = yatay 16:9, D = dikey 9:16) sol üst köşede; açılımı sağdaki "Kadraj kodları" listesinde
        const code = `${which === 'h' ? 'Y' : 'D'}${i + 1}`;
        const small = r.w < 700;
        return <Tag key={k} x={small ? (which === 'h' ? r.x + r.w + 6 : r.x - 6) : r.x + 10} y={small ? r.y + 70 + (i % 3) * 64 : r.y + 84} t={code} c={col} size={small ? 60 : 76} anchor={small && which === 'v' ? 'end' : 'start'} />;
      })}
    </g>
  );
};

const SPOT_KEYS = Object.keys(SP) as (keyof typeof SP)[];
/** numara rozetinin işarete göre kayması (yakın noktalar üst üste binmesin) */
const SPOT_TAG: Partial<Record<keyof typeof SP, [number, number]>> = {
  nerminWall: [70, 92],
  nerminWallNear: [-10, 200],
  nerminSofa: [-150, 120],
  front: [-40, 170],
};
const SpotMarks: React.FC = () => (
  <g fontFamily={FONT}>
    {SPOT_KEYS.map((k, i) => {
      const s = SP[k];
      return (
        <g key={k}>
          <ellipse cx={s.x} cy={s.y} rx={54} ry={16} fill="none" stroke={ACCENT} strokeWidth={8} />
          <path d={`M ${s.x} ${s.y} l ${s.facing === 'left' ? -80 : 80} 0`} stroke={ACCENT} strokeWidth={8} />
          <circle cx={s.x + (SPOT_TAG[k]?.[0] ?? 0)} cy={s.y + (SPOT_TAG[k]?.[1] ?? 92)} r={54} fill={BG} stroke={ACCENT} strokeWidth={6} />
          <text x={s.x + (SPOT_TAG[k]?.[0] ?? 0)} y={s.y + (SPOT_TAG[k]?.[1] ?? 92) + 30} textAnchor="middle" fill={ACCENT} fontSize={86} fontWeight={800}>
            {i + 1}
          </text>
        </g>
      );
    })}
  </g>
);

const CrackMarks: React.FC = () => {
  const c = LR.objects.crack;
  const pts = [
    ['birleşim', c.joint, 'start'],
    ['diyagonal ucu', c.diagonal.end, 'end'],
    ['kılcal ortası', c.hairline.mid, 'start'],
  ] as const;
  const t = LR.objects.tablet;
  return (
    <g>
      {pts.map(([n, q, a]) => (
        <g key={n}>
          <circle cx={q.x} cy={q.y} r={22} fill="none" stroke="#FF6B5E" strokeWidth={8} />
          <Tag x={a === 'start' ? q.x + 34 : q.x - 34} y={q.y - 30} t={n} c="#FF8A7E" size={70} anchor={a} />
        </g>
      ))}
      <rect x={t.x} y={t.y} width={t.w} height={t.h} fill="none" stroke="#FF6B5E" strokeWidth={6} />
      <Tag x={t.x + t.w + 20} y={t.y + 120} t="tablet" c="#FF8A7E" size={70} />
    </g>
  );
};

/**
 * NerminOnSofa sandalye gizleme denetimi: her `[data-lr-sit]` sarmalayıcısında seçicinin tam 3 grubu
 * (arkalık, oturak, ön ayaklar) yakalayıp gizlediğini doğrular; yakalamıyorsa sayfanın üstüne kırmızı uyarı çizer.
 */
const SitCheck: React.FC<{x: number; y: number}> = ({x, y}) => {
  const [msg, setMsg] = React.useState<string | null>(null);
  React.useLayoutEffect(() => {
    const roots = Array.from(document.querySelectorAll('[data-lr-sit]'));
    const bad: string[] = [];
    roots.forEach((r, i) => {
      const hit = Array.from(r.querySelectorAll(NERMIN_CHAIR_SELECTOR.replace('[data-lr-sit] ', ':scope ')));
      const hidden = hit.filter((e) => getComputedStyle(e).display === 'none').length;
      if (hit.length !== NERMIN_CHAIR_GROUPS || hidden !== NERMIN_CHAIR_GROUPS) bad.push(`#${i + 1}: ${hit.length} grup, ${hidden} gizli`);
    });
    setMsg(roots.length && !bad.length ? null : bad.length ? bad.join(' · ') : null);
  }, []);
  if (!msg) {
    return (
      <text x={x} y={y} fill="#4CC38A" fontFamily={FONT} fontSize={22} fontWeight={600}>
        Kanepe denetimi: Nermin'in sandalyesi gizli (3/3 grup, seçici doğrulandı)
      </text>
    );
  }
  return (
    <g fontFamily={FONT}>
      <rect x={x - 16} y={y - 40} width={1500} height={60} rx={8} fill="#B3261E" />
      <text x={x} y={y} fill="#fff" fontSize={26} fontWeight={800}>
        {`UYARI: NerminOnSofa sandalye seçicisi tutmuyor (Nermin.tsx yapısı değişti?) — ${msg}`}
      </text>
    </g>
  );
};

const DIAG = {kind: 'diagonal-structural' as const, progress: 1};
const HAIR = {kind: 'hairline-plaster' as const, progress: 1};

export const LivingRoomSheet: React.FC = () => {
  ensureFonts();
  const s = 660;
  const gap = 46;
  const x0 = 70;
  const col = (i: number) => x0 + i * (s + gap);
  const r1 = 180;
  const r2 = r1 + s + 120;
  const r3 = r2 + s + 140;
  const cropH = 580;
  const vW = (cropH * 9) / 16;
  const V = LR.frames.vertical;
  const Hh = LR.frames.horizontal;
  const infoX = col(4) - 10;
  const pal: [string, string][] = [
    ['#E3D2B3', 'duvar'],
    ['#4F7D7B', 'kanepe'],
    ['#9C3030', 'halı'],
    ['#7B4D33', 'ceviz'],
    ['#C79645', 'fon perde'],
    ['#F7F2E7', 'dantel'],
  ];
  const vlist: [keyof typeof V, string, React.ReactNode][] = [
    ['wide', '9:16 geniş', <RoomScene time="day" cast="wall" crack={DIAG} />],
    ['twoShotWall', '9:16 iki kişi (duvar)', <RoomScene time="day" cast="wallNear" crack={DIAG} />],
    ['sofa', '9:16 kanepe', <RoomScene time="evening" cast="sofa" crack={HAIR} />],
    ['crackClose', '9:16 çatlak + kesit', <RoomScene time="day" crack={DIAG} cut={0.55} hideForeground />],
    ['tabletClose', '9:16 tablet', <RoomScene time="evening" hideForeground />],
  ];
  const hlist: [keyof typeof Hh, string, React.ReactNode][] = [
    ['wide', '16:9 geniş', <RoomScene time="day" cast="wall" crack={DIAG} />],
    ['twoShotWall', '16:9 iki kişi (duvar)', <RoomScene time="day" cast="wall" crack={DIAG} />],
    ['sofaTwoShot', '16:9 kanepe iki kişi', <RoomScene time="evening" cast="sofa" crack={HAIR} />],
    ['hairlineClose', '16:9 kılcal çatlak yakın', <RoomScene time="day" crack={HAIR} hideForeground />],
    ['jointClose', '16:9 birleşim yakın', <RoomScene time="day" crack={DIAG} hideForeground />],
    ['tabletClose', '16:9 tablet + çay', <RoomScene time="day" hideForeground />],
  ];
  const hx0 = x0 + 5 * (vW + 36) + 10;
  const hw = (3600 - 70 - hx0 - 2 * 36) / 3;
  const hh = (hw * 9) / 16;
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg width={3600} height={2800} viewBox="0 0 3600 2800">
        <text x={70} y={92} fill={INK} fontFamily={FONT} fontSize={58} fontWeight={800}>
          Oturma odası · Nermin Teyze'nin evi
        </text>
        <text x={70} y={140} fill={INK_SOFT} fontFamily={FONT} fontSize={28}>
          {`Set 2400×2400 · zemin y=${LR.floorY} · karakter ölçeği ${LR.characterScale} (perspektif: scaleAt(y)) · ufuk y=${LR.horizonY} · ışık sağdan (gündüz pencere, akşam abajur)`}
        </text>
        <SitCheck x={2050} y={92} />
        {/* 1. satır: zamanlar ve katmanlar */}
        <Cell x={col(0)} y={r1} s={s} label="Gündüz (day)" sub="arka + ön katman · diyagonal çatlak">
          <RoomScene time="day" crack={DIAG} />
        </Cell>
        <Cell x={col(1)} y={r1} s={s} label="Akşam (evening)" sub="abajur + avize · kılcal çatlak">
          <RoomScene time="evening" crack={HAIR} />
        </Cell>
        <Cell x={col(2)} y={r1} s={s} label="Yalnız arka katman" sub="layer='back' · karakterler bunun üstüne">
          <RoomScene time="day" front={false} />
        </Cell>
        <Cell x={col(3)} y={r1} s={s} label="Yalnız ön katman" sub="layer='front' · hüzme, toz, bulanık ön plan">
          <rect x={0} y={0} width={2400} height={2400} fill="#3A4A5E" />
          <RoomScene time="day" back={false} />
        </Cell>
        {/* 2. satır: karakterler yerinde, kadrajlar, kesit */}
        <Cell x={col(0)} y={r2} s={s} label="Karakterler yerinde (gündüz)" sub="numaralar → sağdaki durma noktaları listesi">
          <RoomScene time="day" cast="wall" crack={DIAG} />
          <SpotMarks />
          <CrackMarks />
        </Cell>
        <Cell x={col(1)} y={r2} s={s} label="Kanepe sahnesi (akşam)" sub="NerminOnSofa · Elif ortada">
          <RoomScene time="evening" cast="sofa" crack={HAIR} />
        </Cell>
        <Cell x={col(2)} y={r2} s={s} label="Kamera kadrajları" sub="yeşil Y = 16:9 · lila D = 9:16 · düz çizgi = geniş">
          <RoomScene time="day" cast="all" crack={DIAG} />
          <FrameOutlines which="h" />
          <FrameOutlines which="v" />
        </Cell>
        <Cell x={col(3)} y={r2} s={s} label="Sıva kesiti (wallCutaway=1)" sub="kolon · kiriş · tuğla dolgu · kademeli çatlak" vb="660 480 980 980">
          <RoomScene time="day" crack={DIAG} cut={1} hideForeground />
        </Cell>
        {/* bilgi sütunu */}
        <g fontFamily={FONT}>
          <rect x={infoX} y={r1 - 4} width={3530 - infoX} height={2 * s + 128} rx={18} fill={PANEL} />
          <text x={infoX + 36} y={r1 + 56} fill={ACCENT} fontSize={34} fontWeight={700}>Palet (gündüz)</text>
          {pal.map(([c, n], i) => (
            <g key={c}>
              <rect x={infoX + 36 + (i % 2) * 270} y={r1 + 86 + Math.floor(i / 2) * 68} width={56} height={56} rx={10} fill={c} />
              <text x={infoX + 106 + (i % 2) * 270} y={r1 + 112 + Math.floor(i / 2) * 68} fill={INK} fontSize={26} fontWeight={600}>{n}</text>
              <text x={infoX + 106 + (i % 2) * 270} y={r1 + 138 + Math.floor(i / 2) * 68} fill={INK_SOFT} fontSize={20}>{c}</text>
            </g>
          ))}
          <text x={infoX + 36} y={r1 + 336} fill={ACCENT} fontSize={34} fontWeight={700}>Durma noktaları</text>
          {Object.entries(SP).map(([k, v], i) => (
            <text key={k} x={infoX + 36} y={r1 + 376 + i * 32} fill={INK} fontSize={21}>
              {`${i + 1}. ${k}: x ${v.x}, y ${v.y}, ölçek ${v.scale}, ${v.facing === 'left' ? 'sola' : 'sağa'}`}
            </text>
          ))}
          <text x={infoX + 36} y={r1 + 632} fill={ACCENT} fontSize={34} fontWeight={700}>Kadraj kodları</text>
          {Object.entries(LR.frames.horizontal).map(([k, f], i) => (
            <text key={'hk' + k} x={infoX + 36} y={r1 + 672 + i * 32} fill={H_COL} fontSize={21} fontWeight={600}>
              {`Y${i + 1} ${k} · ${f.zoom}`}
            </text>
          ))}
          {Object.entries(LR.frames.vertical).map(([k, f], i) => (
            <text key={'vk' + k} x={infoX + 330} y={r1 + 672 + i * 32} fill={V_COL} fontSize={21} fontWeight={600}>
              {`D${i + 1} ${k} · ${f.zoom}`}
            </text>
          ))}
          <text x={infoX + 36} y={r1 + 938} fill={ACCENT} fontSize={34} fontWeight={700}>Işık</text>
          {[
            'Gündüz: pencere (sağ) · hüzme + zemin lekesi',
            'Akşam: abajur (sağ) + avize · #FFD08A',
            'Karakter rim: sağdan sıcak (varsayılan)',
            'Toz zerreleri, tül, yaprak, buhar: canlı',
          ].map((t, i) => (
            <text key={i} x={infoX + 36} y={r1 + 978 + i * 30} fill={INK} fontSize={21}>{t}</text>
          ))}
          <text x={infoX + 36} y={r1 + 1130} fill={ACCENT} fontSize={34} fontWeight={700}>Çatlak (prop crack)</text>
          {[
            "hairline-plaster: dolgu–kolon/kiriş derzinde kılcal",
            "diagonal-structural: birleşimden inen X çatlak",
            'progress 0..1 · wallCutaway 0..1 sıvayı açar',
          ].map((t, i) => (
            <text key={i} x={infoX + 36} y={r1 + 1170 + i * 30} fill={INK} fontSize={21}>{t}</text>
          ))}
          <text x={infoX + 36} y={r1 + 1290} fill={ACCENT} fontSize={34} fontWeight={700}>Katman ayrımı</text>
          {['Set: duvar, mobilya, kanepe, sehpa, objeler', 'Karakter: sandalye (Nermin otururken gizlenir)', 'Ön: bitki, berjer, orta sehpa, ışık havası'].map((t, i) => (
            <text key={i} x={infoX + 36} y={r1 + 1330 + i * 30} fill={INK} fontSize={21}>{t}</text>
          ))}
        </g>
        {/* 3. satır: kadraj kırpımları */}
        {vlist.map(([k, l, c], i) => (
          <Crop key={'v' + k} x={x0 + i * (vW + 36)} y={r3} w={vW} h={cropH} f={V[k]} outW={1080} outH={1920} label={l} sub={`${k} · zoom ${V[k].zoom}`} safe>
            {c}
          </Crop>
        ))}
        {hlist.map(([k, l, c], i) => (
          <Crop key={'h' + k} x={hx0 + (i % 3) * (hw + 36)} y={r3 + Math.floor(i / 3) * (hh + 96)} w={hw} h={hh} f={Hh[k]} outW={1920} outH={1080} label={l} sub={`${k} · zoom ${Hh[k].zoom}`}>
            {c}
          </Crop>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** 16:9 kahraman görseli: belgelenmiş sabit kuruluş karesi (frames.horizontal.hero) */
const HERO_H: CameraFrame = LR.frames.horizontal.hero;
/** 9:16 kahraman: bölümde kullanılan iki kişilik duvar çekimi (frames.vertical.twoShotWall) */
const HERO_V: CameraFrame = LR.frames.vertical.twoShotWall;
const HeroCast: React.FC = () => {
  const frame = useCurrentFrame();
  void frame;
  return <RoomScene time="day" cast="wall" crack={DIAG} />;
};
export const LivingRoomHero: React.FC = () => (
  <AbsoluteFill style={{background: BG}}>
    <svg width={1920} height={1080} viewBox={frameViewBox(HERO_H, 1920, 1080)}>
      <HeroCast />
    </svg>
  </AbsoluteFill>
);
export const LivingRoomHero9x16: React.FC = () => (
  <AbsoluteFill style={{background: BG}}>
    <svg width={1080} height={1920} viewBox={frameViewBox(HERO_V, 1080, 1920)}>
      <RoomScene time="day" cast="heroNear" crack={DIAG} />
    </svg>
  </AbsoluteFill>
);
