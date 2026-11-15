import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  GLYPH_ORDER,
  LOGO_COLORS,
  LOGO_DOTS,
  LOGO_GLYPHS,
  LOGO_LEFT_BEVEL,
  LOGO_STRIPES,
  LOGO_TAGLINE,
  LOGO_TOP_BAND,
  LOGO_VIEWBOX,
} from '../../characters/stari/logoPaths';

// Doğrulama: izlenmiş logo vektörü. mode='color' -> logonun yeniden çizimi,
// mode='mask' -> her harf ayrı saf renkte (IoU ölçümü için), şerit/bant yok.
export const MASK_COLORS: Record<string, string> = {
  S: '#FF0000', T: '#00FF00', A: '#0000FF', R: '#FFFF00',
  I1: '#FF00FF', K: '#00FFFF', I2: '#FF8000', Z: '#8000FF',
  dotI1: '#80FF00', dotI2: '#0080FF', tagline: '#FFFFFF',
};

export const LogoTrace: React.FC<{mode: 'color' | 'mask'}> = ({mode}) => {
  const mask = mode === 'mask';
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${LOGO_VIEWBOX.w} ${LOGO_VIEWBOX.h}`}
        shapeRendering={mask ? 'crispEdges' : 'geometricPrecision'}
      >
        {!mask && (
          <g>
            {LOGO_STRIPES.map((s, i) => (
              <rect key={i} x={s.x} y={s.top} width={s.w} height={s.bottom - s.top} fill={s.color} />
            ))}
            <rect x={0} y={LOGO_TOP_BAND.y} width={LOGO_VIEWBOX.w} height={LOGO_TOP_BAND.h} fill={LOGO_TOP_BAND.color} opacity={LOGO_TOP_BAND.opacity} />
            <rect x={LOGO_LEFT_BEVEL.x} y={0} width={LOGO_LEFT_BEVEL.w} height={LOGO_VIEWBOX.h} fill={LOGO_LEFT_BEVEL.color} />
          </g>
        )}
        {GLYPH_ORDER.map((id) => {
          const g = LOGO_GLYPHS[id];
          return <path key={id} d={g.d} fillRule="evenodd" fill={mask ? MASK_COLORS[id] : LOGO_COLORS[g.color]} />;
        })}
        {(['I1', 'I2'] as const).map((k) => (
          <circle key={k} cx={LOGO_DOTS[k].cx} cy={LOGO_DOTS[k].cy} r={LOGO_DOTS[k].r} fill={mask ? MASK_COLORS['dot' + k] : LOGO_COLORS.lavender} />
        ))}
        <path d={LOGO_TAGLINE.d} fillRule="evenodd" fill={mask ? MASK_COLORS.tagline : LOGO_COLORS.white} />
      </svg>
    </AbsoluteFill>
  );
};
