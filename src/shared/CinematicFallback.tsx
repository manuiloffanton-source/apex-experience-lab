import { useState } from 'react';
import { motion } from 'motion/react';
import { assetUrl } from '../core/assets';

interface CinematicFallbackProps {
  conceptId: 'emergence' | 'liquid-genesis' | 'chrome-chamber';
  reason?: string;
}

const META: Record<
  CinematicFallbackProps['conceptId'],
  { title: string; subtitle: string; image: string; spec: string }
> = {
  emergence: {
    title: 'EMERGENCE',
    subtitle: 'Studio Light Blade & Silhouette Study',
    image: assetUrl('fallbacks/emergence.png'),
    spec: 'CINEMATIC STILL · 85MM · STUDIO LIGHT BLADE',
  },
  'liquid-genesis': {
    title: 'LIQUID GENESIS',
    subtitle: 'Molten Chrome Sculpture to Surface Continuity',
    image: assetUrl('fallbacks/liquid-genesis.png'),
    spec: 'CINEMATIC STILL · 100MM · SPECULAR CONTINUITY',
  },
  'chrome-chamber': {
    title: 'THE CHROME CHAMBER',
    subtitle: 'Brutalist Architectural Vault & Spatial Reflection',
    image: assetUrl('fallbacks/chrome-chamber.png'),
    spec: 'CINEMATIC STILL · 35MM · ARCHITECTURAL GALLERY',
  },
};

export function CinematicFallback({ conceptId, reason }: CinematicFallbackProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const info = META[conceptId];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background:
          'radial-gradient(ellipse 70% 45% at 50% 48%, #1C2229 0%, #0D1015 48%, #090B0E 100%)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {!imgError && (
        <motion.img
          src={info.image}
          alt={`APEX ${info.title} studio visual`}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: imgLoaded ? 1 : 0, scale: 1 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            filter: 'contrast(1.04)',
          }}
        />
      )}

      {/* Subtle architectural specular sweep overlay for living studio atmosphere */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '-45%', opacity: 0.14 }}
        animate={{ x: '45%', opacity: 0.24 }}
        transition={{
          duration: 7,
          repeat: Infinity,
          repeatType: 'reverse',
          ease: 'easeInOut',
        }}
        style={{
          position: 'absolute',
          inset: '-20%',
          background:
            'linear-gradient(108deg, transparent 38%, rgba(243,245,247,0.14) 50%, transparent 62%)',
          pointerEvents: 'none',
        }}
      />

      {/* Fallback architectural graphic if still hasn't been captured yet */}
      {imgError && (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            textAlign: 'center',
            padding: '0 24px',
            maxWidth: 560,
          }}
        >
          <div className="mono-label" style={{ marginBottom: 14 }}>
            {info.spec}
          </div>
          <h2
            className="display-title"
            style={{ fontSize: 'clamp(28px, 6vw, 56px)', marginBottom: 12 }}
          >
            {info.title}
          </h2>
          <p
            style={{
              fontSize: 13,
              color: 'var(--chrome)',
              letterSpacing: '0.04em',
              lineHeight: 1.6,
            }}
          >
            {info.subtitle}
          </p>
        </div>
      )}

      {/* Subtle bottom-left status badge */}
      <div
        style={{
          position: 'absolute',
          left: 'max(20px, var(--safe-left))',
          bottom: 'max(86px, calc(var(--safe-bottom) + 74px))',
          zIndex: 5,
          padding: '6px 10px',
          background: 'rgba(9, 11, 14, 0.78)',
          border: '1px solid var(--hairline)',
          pointerEvents: 'none',
        }}
      >
        <span className="mono-label" style={{ color: 'var(--chrome)' }}>
          {reason || 'CINEMATIC STILL FALLBACK'}
        </span>
      </div>
    </div>
  );
}
