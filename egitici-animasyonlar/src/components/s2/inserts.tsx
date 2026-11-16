// Sezon 2 — tam ekran "insert" çizimleri: genel cihaz ekranı (sorgu), kontrol kartı, telefonla fotoğraf.
// Arayüzler GENERİKTİR: gerçek kurum/marka adı, logo, renk ya da arayüz taklidi yok; ekranda her zaman 'temsilî' etiketi bulunur.
import React from 'react';
import {useVideoConfig} from 'remotion';
import type {CameraFrame} from '../../sets/contracts';
import type {InsertContent} from '../../types';
import {theme} from '../../theme';
import {pick} from './plan';
import type {Orientation, ScenePlan} from './plan';
import {SETS, frameByName} from './sets';
import type {SetCtx} from './sets';
import {clamp, easeOut, easeOutBack, smooth} from './time';

const nb = (t: string) => t.replace(/(\d) (?=\S)/g, '$1 ');
const ACC = '#F2A93B';

const Device: React.FC<{w: number; h: number; kind: 'tablet' | 'phone'; children: React.ReactNode}> = ({w, h, kind, children}) => {
  const bez = kind === 'phone' ? 22 : 30;
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: kind === 'phone' ? 70 : 54, background: 'linear-gradient(145deg,#5C6878,#3E4856)', boxShadow: '0 40px 80px rgba(0,0,0,0.45), inset 0 2px 0 rgba(255,255,255,0.18)'}}>
      {/* turuncu köşe tamponları (Elif'in tableti ile aynı aile) */}
      {kind === 'tablet' &&
        [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ].map(([x, y], i) => <div key={i} style={{position: 'absolute', width: 84, height: 84, left: x ? w - 84 : 0, top: y ? h - 84 : 0, borderRadius: x === y ? (x ? '0 0 54px 0' : '54px 0 0 0') : x ? '0 54px 0 0' : '0 0 0 54px', background: ACC, opacity: 0.95}} />)}
      <div style={{position: 'absolute', inset: bez, borderRadius: kind === 'phone' ? 50 : 26, overflow: 'hidden', background: '#F4F6F8'}}>{children}</div>
    </div>
  );
};

const ScreenInsert: React.FC<{c: Extract<InsertContent, {kind: 'screen'}>; f: number; plan: ScenePlan; o: Orientation}> = ({c, f, plan, o}) => {
  const v = o === 'vertical';
  const kind = c.device ?? 'tablet';
  const W = kind === 'phone' ? (v ? 600 : 380) : v ? 920 : 1000;
  const H = kind === 'phone' ? (v ? 1000 : 680) : v ? 880 : 660;
  // dikey: cihaz 'temsilî' etiketinin altından alt yazı bandına kadar (y 380–1260), etiket cihazın alt kenarına biner
  // (y ≈ 1215–1305; alt yazı kutusu ≥ 1345'te başlar) · yatay: cihaz solda, etiket sağda (alt yazı bandı boş kalır)
  const box = v ? {left: (1080 - W) / 2, top: 380} : {left: kind === 'phone' ? 600 : 230, top: 150};
  const cpos: React.CSSProperties = v ? {left: '50%', top: box.top + H - 45, transform: 'translateX(-50%)'} : {left: box.left + W + 60, top: box.top + H * 0.42, maxWidth: 1920 - (box.left + W + 60) - 110};
  const typeAt = plan.t(c.typeAt, 12);
  const q = c.query ?? '';
  const typed = q.slice(0, Math.max(0, Math.floor((f - typeAt) / 2.2)));
  const typedDone = f - typeAt >= q.length * 2.2;
  const resultAt = plan.t(c.resultAt, typeAt + Math.round(q.length * 2.2) + 22);
  const searching = f >= resultAt - 16 && f < resultAt;
  const r = easeOutBack(clamp((f - resultAt) / 12));
  const calloutAt = plan.t(c.callout?.at, resultAt + 30);
  const co = easeOutBack(clamp((f - calloutAt) / 12));
  const fs = v ? 38 : 30;
  const push = 1 + 0.035 * smooth(clamp(f / plan.frames));
  // giriş: cihaz İLK karede tam görünür (sert kesmede önceki çekimin tablete push-in'iyle eşleşir; 'fade'/'dip' girişini
  // sahne sarmalayıcısı yapar) ve kısa bir yakınlaşmayla yerine oturur
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', ...box, transform: `scale(${push * (0.95 + 0.05 * easeOut(clamp(f / 14)))})`}}>
        <Device w={W} h={H} kind={kind}>
          <div style={{fontFamily: theme.font, height: '100%', display: 'flex', flexDirection: 'column'}}>
            <div style={{background: '#2F4A5E', color: '#F4F1EA', padding: v ? '30px 36px' : '24px 32px', fontSize: fs, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 16}}>
              <div style={{width: fs * 1.1, height: fs * 1.1, borderRadius: 10, background: 'rgba(255,255,255,0.18)'}} />
              {c.appTitle}
            </div>
            <div style={{padding: v ? 36 : 30, display: 'flex', flexDirection: 'column', gap: v ? 30 : 24, flex: 1}}>
              <div style={{display: 'flex', gap: 14}}>
                <div style={{flex: 1, height: fs * 2.1, borderRadius: 16, background: '#FFFFFF', border: '3px solid #C9D3DC', display: 'flex', alignItems: 'center', padding: '0 22px', gap: 14, fontSize: fs, color: '#1E3247'}}>
                  <svg width={fs} height={fs} viewBox="0 0 24 24">
                    <circle cx={10} cy={10} r={7} stroke="#7A8896" strokeWidth={2.5} fill="none" />
                    <line x1={15} y1={15} x2={21} y2={21} stroke="#7A8896" strokeWidth={2.5} strokeLinecap="round" />
                  </svg>
                  <span style={{whiteSpace: 'nowrap', overflow: 'hidden'}}>{typed}</span>
                  <span style={{width: 3, height: fs * 1.1, background: '#1E3247', opacity: !typedDone || Math.floor(f / 15) % 2 === 0 ? (f >= typeAt ? 1 : 0) : 0}} />
                </div>
                <div style={{height: fs * 2.1, padding: '0 26px', borderRadius: 16, background: searching ? '#1F6E73' : '#23858B', color: '#fff', display: 'flex', alignItems: 'center', fontWeight: 700, fontSize: fs * 0.9, transform: `scale(${searching ? 0.96 : 1})`}}>Ara</div>
              </div>
              {searching && (
                <div style={{display: 'flex', justifyContent: 'center', padding: 30}}>
                  <svg width={70} height={70} viewBox="0 0 50 50" style={{transform: `rotate(${f * 14}deg)`}}>
                    <circle cx={25} cy={25} r={18} stroke="#C9D3DC" strokeWidth={5} fill="none" />
                    <path d="M25 7 A18 18 0 0 1 43 25" stroke="#23858B" strokeWidth={5} fill="none" strokeLinecap="round" />
                  </svg>
                </div>
              )}
              {c.result && f >= resultAt && (
                <div style={{background: '#FFFFFF', borderRadius: 20, border: `3px solid ${c.result.tone === 'info' ? '#8FB3D9' : '#D5DBE1'}`, padding: v ? '30px 34px' : '24px 30px', opacity: clamp(r * 1.4), transform: `translateY(${(1 - clamp(r)) * 24}px)`}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: fs * 1.05, fontWeight: 800, color: '#4A5866'}}>
                    <div style={{width: fs * 1.2, height: fs * 1.2, borderRadius: 999, background: '#E3E8ED', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7A8896', fontSize: fs * 0.8}}>i</div>
                    {nb(c.result.title)}
                  </div>
                  {/* sonuç satırları (ör. "Örnek ekran — gerçek hizmetin arayüzü değildir."): ekranın gerçek hizmet sanılmasını
                      önleyen satır olabilir → büyük ve koyu gri (beyaz zeminde ≈ 8:1 kontrast) */}
                  {(c.result.lines ?? []).map((l, i) => (
                    <div key={i} style={{fontSize: fs * (v ? 0.86 : 0.9), fontWeight: 600, color: '#3B4754', marginTop: 14, lineHeight: 1.3, opacity: clamp((f - resultAt - 8 - i * 8) / 10)}}>
                      {nb(l)}
                    </div>
                  ))}
                </div>
              )}
              <div style={{flex: 1}} />
              {/* sayfanın geri kalanı: içeriksiz, genel yer tutucu satırlar (okunacak metin yok) */}
              {(v ? [0, 1] : [0]).map((k) => (
                <div key={k} style={{display: 'flex', gap: 22, alignItems: 'center', padding: v ? '22px 24px' : '16px 20px', borderRadius: 18, background: '#FFFFFF', border: '2px solid #E3E8ED'}}>
                  <div style={{width: fs * 1.6, height: fs * 1.6, borderRadius: 14, background: '#E3E8ED', flexShrink: 0}} />
                  <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 12}}>
                    <div style={{height: 16, borderRadius: 8, background: '#D5DCE3', width: `${72 - k * 14}%`}} />
                    <div style={{height: 14, borderRadius: 7, background: '#E6EAEE', width: `${54 + k * 10}%`}} />
                  </div>
                </div>
              ))}
              {[0, 1].map((i) => (
                <div key={i} style={{height: 16, borderRadius: 8, background: '#E3E8ED', width: `${80 - i * 22}%`, opacity: 0.8}} />
              ))}
            </div>
          </div>
        </Device>
      </div>
      {c.callout && f >= calloutAt && (
        <div
          style={{
            position: 'absolute',
            ...cpos,
            transform: `${v ? 'translateX(-50%) ' : ''}scale(${0.7 + 0.3 * co})`,
            transformOrigin: v ? 'center' : 'left center',
            opacity: clamp(co * 1.4),
            background: theme.bg,
            border: `4px solid ${ACC}`,
            color: theme.ink,
            fontFamily: theme.font,
            fontWeight: 800,
            fontSize: v ? 44 : 38,
            padding: v ? '18px 36px' : '14px 30px',
            borderRadius: v ? 999 : 36,
            whiteSpace: v ? 'nowrap' : 'normal',
            lineHeight: 1.2,
            boxShadow: '0 16px 40px rgba(0,0,0,0.35)',
          }}
        >
          {nb(c.callout.text)}
        </div>
      )}
    </div>
  );
};

const CardInsert: React.FC<{c: Extract<InsertContent, {kind: 'card'}>; f: number; plan: ScenePlan; o: Orientation}> = ({c, f, plan, o}) => {
  const v = o === 'vertical';
  const fs = v ? 54 : 46;
  const n = c.items.length;
  const tAt = (i: number) => plan.t(c.items[i].at, plan.lines[i]?.start ?? Math.round(15 + (i * (plan.frames - 40)) / Math.max(1, n)));
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: v ? '370px 80px 430px' : '110px 200px 190px'}}>
      <div
        style={{
          width: v ? 920 : 1250,
          background: '#FBF8F1',
          borderRadius: 28,
          padding: v ? '56px 56px 64px' : '48px 64px 56px',
          fontFamily: theme.font,
          color: '#1E3247',
          boxShadow: '0 30px 70px rgba(0,0,0,0.4)',
          // ilk karede görünür (giriş geçişini sahne sarmalayıcısı yapar); yalnız hafif dönüp yerine oturur
          transform: `rotate(${-1.2 + 1.2 * easeOut(clamp(f / 16))}deg) translateY(${(1 - easeOut(clamp(f / 14))) * 40}px)`,
        }}
      >
        <div style={{fontSize: fs * 1.15, fontWeight: 800, lineHeight: 1.1, textWrap: 'balance'} as React.CSSProperties}>{nb(c.title)}</div>
        <div style={{width: 120, height: 9, borderRadius: 5, background: ACC, margin: '20px 0 34px'}} />
        {c.items.map((it, i) => {
          const at = tAt(i);
          const a = clamp((f - at) / 10);
          const tick = clamp((f - at - 8) / 10);
          return (
            <div key={i} style={{display: 'flex', gap: 24, alignItems: 'center', marginBottom: i === n - 1 ? 0 : 30, opacity: 0.25 + 0.75 * a, transform: `translateX(${(1 - easeOutBack(a)) * -20}px)`}}>
              <div style={{width: fs * 1.1, height: fs * 1.1, borderRadius: 12, border: `4px solid ${tick > 0 ? '#23858B' : '#9AA7B3'}`, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                {(c.check ?? true) && (
                  <svg width={fs * 0.85} height={fs * 0.85} viewBox="0 0 24 24">
                    <path d="M4 12.5 L10 18 L20 6" stroke="#23858B" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - tick)} />
                  </svg>
                )}
              </div>
              <div style={{fontSize: fs, fontWeight: 650, lineHeight: 1.22, textWrap: 'balance'} as React.CSSProperties}>{nb(it.text)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Telefonla fotoğraf: bir set kadrajını telefon vizöründe gösterir; deklanşörde beyaz flaş. */
const PhotoInsert: React.FC<{c: Extract<InsertContent, {kind: 'photo'}>; f: number; plan: ScenePlan; o: Orientation}> = ({c, f, plan, o}) => {
  const v = o === 'vertical';
  const S = SETS[c.set.id];
  const time = c.set.time ?? S.defaultTime;
  const fr0 = pick(c.frame, o);
  const fr: CameraFrame = typeof fr0 === 'string' ? frameByName(S, fr0, o) : fr0;
  const W = v ? 600 : 400;
  const H = v ? 980 : 690; // dikey: telefon y 340–1320, etiket alt kenara biner (alt yazı kutusunun üstünde)
  const box = v ? {left: (1080 - W) / 2, top: 340} : {left: 620, top: 130};
  const sw = W - 44;
  const sh = H - 44;
  // vizörde hafif el titremesi + yavaş yakınlaşma
  const z = fr.zoom * (sw / (v ? 1080 : 1920)) * (1 + 0.05 * smooth(clamp(f / plan.frames)));
  const vw = sw / z;
  const vh = sh / z;
  const jx = Math.sin(f * 0.07) * 4 + Math.sin(f * 0.19) * 2;
  const jy = Math.sin(f * 0.09 + 1) * 3;
  const shot = plan.t(c.stampAt, Math.round(plan.frames * 0.55));
  const flash = f >= shot ? clamp(1 - (f - shot) / 8) : 0;
  const ctx: SetCtx = {time, props: {...S.defaults, ...(c.set.props ?? {})}, orientation: o, cam: {x: fr.x, y: fr.y, zoom: z, t: 1}, occupants: []};
  const cap = easeOutBack(clamp((f - shot - 6) / 12));
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', ...box, transform: `scale(${0.95 + 0.05 * easeOut(clamp(f / 14))}) rotate(${v ? -2 : -3}deg)`}}>
        <Device w={W} h={H} kind="phone">
          <svg width={sw} height={sh} viewBox={`${fr.x - vw / 2 + jx} ${fr.y - vh / 2 + jy} ${vw} ${vh}`} style={{display: 'block'}}>
            <S.Back ctx={ctx} />
            <S.Front ctx={ctx} />
          </svg>
          {/* vizör ızgarası + deklanşör */}
          <svg width={sw} height={sh} style={{position: 'absolute', inset: 0}}>
            {[1, 2].map((i) => (
              <g key={i} stroke="rgba(255,255,255,0.45)" strokeWidth={2}>
                <line x1={(sw * i) / 3} y1={0} x2={(sw * i) / 3} y2={sh} />
                <line x1={0} y1={(sh * i) / 3} x2={sw} y2={(sh * i) / 3} />
              </g>
            ))}
            <circle cx={sw / 2} cy={sh - 90} r={44} fill="none" stroke="#fff" strokeWidth={6} />
            <circle cx={sw / 2} cy={sh - 90} r={34 * (f >= shot && f < shot + 6 ? 0.85 : 1)} fill="#fff" />
            <rect width={sw} height={sh} fill="#fff" opacity={flash} />
          </svg>
        </Device>
      </div>
      {c.caption && f >= shot && (
        <div style={{position: 'absolute', ...(v ? {left: '50%', top: box.top + H - 60} : {left: box.left + W + 70, top: box.top + H * 0.45}), transform: `${v ? 'translateX(-50%) ' : ''}scale(${0.7 + 0.3 * cap})`, transformOrigin: v ? 'center' : 'left center', opacity: clamp(cap * 1.4), background: theme.bg, border: `4px solid ${ACC}`, color: theme.ink, fontFamily: theme.font, fontWeight: 800, fontSize: v ? 42 : 36, padding: '16px 34px', borderRadius: 999, whiteSpace: 'nowrap'}}>
          {nb(c.caption)}
        </div>
      )}
    </div>
  );
};

export const InsertView: React.FC<{c: InsertContent; f: number; plan: ScenePlan}> = ({c, f, plan}) => {
  const {width, height} = useVideoConfig();
  const o: Orientation = height > width ? 'vertical' : 'horizontal';
  if (c.kind === 'screen') return <ScreenInsert c={c} f={f} plan={plan} o={o} />;
  if (c.kind === 'card') return <CardInsert c={c} f={f} plan={plan} o={o} />;
  return <PhotoInsert c={c} f={f} plan={plan} o={o} />;
};
