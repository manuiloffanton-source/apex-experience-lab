import { AnimatePresence, motion } from 'motion/react';
import { ViewportState } from '../../core/useViewport';
import { CINEMATIC_ACTS } from './cinematicTimeline';

interface CinematicTypographyProps {
  activeActIndex: number;
  scrollProgress: number;
  viewport: ViewportState;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

/**
 * Six bespoke per-act editorial typography compositions engineered with Motion for React.
 * Each Act adapts its spatial alignment, scale contrast, and breathing room to the live
 * 3D camera composition — zero repeated AI card templates, zero obstruction of the Porsche.
 */
export function CinematicTypography({
  activeActIndex,
  scrollProgress,
  viewport,
}: CinematicTypographyProps) {
  const act = CINEMATIC_ACTS[activeActIndex] ?? CINEMATIC_ACTS[0];
  const isMobile = viewport.isMobile;
  const isNarrow = viewport.width <= 360;

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 20,
        pointerEvents: 'none',
        paddingTop: 'calc(max(14px, var(--safe-top)) + 56px)',
        paddingBottom: isMobile
          ? 'calc(max(16px, var(--safe-bottom)) + 78px)'
          : 'max(36px, var(--safe-bottom))',
        paddingLeft: 'max(20px, var(--safe-left))',
        paddingRight: isMobile ? 'max(20px, var(--safe-right))' : 88,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <AnimatePresence mode="wait">
        {/* ACT 01 — THE AWAKENING: Monumental lower-center hero lockup beneath Porsche */}
        {activeActIndex === 0 && (
          <motion.section
            key="act-01"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.7, ease: EASE_CINEMA }}
            style={{
              marginTop: 'auto',
              textAlign: 'center',
              maxWidth: 780,
              marginLeft: 'auto',
              marginRight: 'auto',
              paddingBottom: isMobile ? 4 : 12,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 10, color: 'var(--chrome)', opacity: 0.8 }}>
              {act.code} · {act.title}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <motion.h1
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, ease: EASE_CINEMA }}
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 300,
                  fontSize: isNarrow
                    ? '24px'
                    : isMobile
                      ? 'clamp(26px, 7.6vw, 34px)'
                      : 'clamp(36px, 4.4vw, 62px)',
                  letterSpacing: isMobile ? '0.18em' : '0.24em',
                  lineHeight: 1.06,
                  textTransform: 'uppercase',
                  color: 'var(--ice-white)',
                  textShadow: '0 4px 28px rgba(9, 11, 14, 0.72)',
                }}
              >
                {act.headline}
              </motion.h1>
            </div>
            <div
              style={{
                width: 48,
                height: 1,
                background: 'var(--hairline-strong)',
                margin: isMobile ? '12px auto' : '16px auto',
              }}
            />
            <p
              className="mono-label"
              style={{
                fontSize: isMobile ? 9 : 11,
                letterSpacing: isMobile ? '0.22em' : '0.32em',
                color: 'var(--chrome)',
              }}
            >
              {act.subline}
            </p>
            {scrollProgress < 0.04 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.72 }}
                transition={{ delay: 1.1, duration: 0.8 }}
                style={{
                  marginTop: isMobile ? 16 : 22,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 9,
                  letterSpacing: '0.28em',
                  color: 'var(--titanium)',
                }}
              >
                SCROLL TO BEGIN FILM
              </motion.div>
            )}
          </motion.section>
        )}

        {/* ACT 02 — THE PERSPECTIVE: Asymmetric upper-left Swiss lockup */}
        {activeActIndex === 1 && (
          <motion.section
            key="act-02"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.65, ease: EASE_CINEMA }}
            style={{
              marginTop: isMobile ? 12 : 28,
              maxWidth: isMobile ? 290 : 480,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 10, color: 'var(--titanium)' }}>
              {act.code} / 06 — {act.title}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 300,
                fontSize: isNarrow
                  ? '22px'
                  : isMobile
                    ? '27px'
                    : 'clamp(30px, 3.6vw, 52px)',
                letterSpacing: '0.16em',
                lineHeight: 1.08,
                textTransform: 'uppercase',
                color: 'var(--ice-white)',
                textShadow: '0 4px 24px rgba(9, 11, 14, 0.78)',
              }}
            >
              {act.headline}
            </h2>
          </motion.section>
        )}

        {/* ACT 03 — THE SURFACE: Refined right-aligned macro composition */}
        {activeActIndex === 2 && (
          <motion.section
            key="act-03"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.65, ease: EASE_CINEMA }}
            style={{
              marginTop: isMobile ? 12 : 'auto',
              marginBottom: isMobile ? 0 : 28,
              marginLeft: 'auto',
              textAlign: 'right',
              maxWidth: isMobile ? 280 : 460,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 10, color: 'var(--chrome)' }}>
              {act.code} / 06 — {act.title}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 300,
                fontSize: isNarrow
                  ? '22px'
                  : isMobile
                    ? '26px'
                    : 'clamp(30px, 3.6vw, 50px)',
                letterSpacing: '0.16em',
                lineHeight: 1.08,
                textTransform: 'uppercase',
                color: 'var(--ice-white)',
                textShadow: '0 4px 28px rgba(9, 11, 14, 0.85)',
              }}
            >
              {act.headline}
            </h2>
          </motion.section>
        )}

        {/* ACT 04 — THE PRECISION: Lower-left automotive catalog typography & restrained specs */}
        {activeActIndex === 3 && (
          <motion.section
            key="act-04"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.65, ease: EASE_CINEMA }}
            style={{
              marginTop: 'auto',
              maxWidth: isMobile ? 320 : 520,
              paddingBottom: isMobile ? 2 : 12,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 8, color: 'var(--titanium)' }}>
              {act.code} / 06 — {act.title}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 300,
                fontSize: isNarrow
                  ? '21px'
                  : isMobile
                    ? '25px'
                    : 'clamp(28px, 3.4vw, 48px)',
                letterSpacing: '0.16em',
                lineHeight: 1.08,
                textTransform: 'uppercase',
                color: 'var(--ice-white)',
                marginBottom: 14,
                textShadow: '0 4px 24px rgba(9, 11, 14, 0.82)',
              }}
            >
              {act.headline}
            </h2>
            {act.specs && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: isMobile ? '6px 14px' : '8px 22px',
                  paddingTop: 10,
                  borderTop: '1px solid var(--hairline)',
                }}
              >
                {act.specs.map((spec) => (
                  <span
                    key={spec}
                    className="mono-label"
                    style={{
                      fontSize: isMobile ? 8.5 : 10,
                      color: 'var(--chrome)',
                      opacity: 0.85,
                    }}
                  >
                    {spec}
                  </span>
                ))}
              </div>
            )}
          </motion.section>
        )}

        {/* ACT 05 — THE CHARACTER: Upper-left high-contrast dramatic framing (keeps crimson rear lightbar clear) */}
        {activeActIndex === 4 && (
          <motion.section
            key="act-05"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.65, ease: EASE_CINEMA }}
            style={{
              marginTop: isMobile ? 10 : 28,
              maxWidth: isMobile ? 300 : 520,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 10, color: 'var(--chrome)', opacity: 0.78 }}>
              {act.code} / 06 — {act.title}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 300,
                fontSize: isNarrow
                  ? '21px'
                  : isMobile
                    ? '25px'
                    : 'clamp(30px, 3.6vw, 52px)',
                letterSpacing: '0.16em',
                lineHeight: 1.08,
                textTransform: 'uppercase',
                color: 'var(--ice-white)',
                textShadow: '0 4px 28px rgba(9, 11, 14, 0.85)',
              }}
            >
              {act.headline}
            </h2>
          </motion.section>
        )}

        {/* ACT 06 — THE ATELIER: Monumental centered gallery finale */}
        {activeActIndex === 5 && (
          <motion.section
            key="act-06"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.8, ease: EASE_CINEMA }}
            style={{
              marginTop: 'auto',
              textAlign: 'center',
              maxWidth: 820,
              marginLeft: 'auto',
              marginRight: 'auto',
              paddingBottom: isMobile ? 4 : 18,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 10, color: 'var(--chrome)' }}>
              {act.code} / 06 — {act.title}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 300,
                fontSize: isNarrow
                  ? '23px'
                  : isMobile
                    ? 'clamp(25px, 7.2vw, 32px)'
                    : 'clamp(34px, 4.2vw, 60px)',
                letterSpacing: isMobile ? '0.16em' : '0.22em',
                lineHeight: 1.06,
                textTransform: 'uppercase',
                color: 'var(--ice-white)',
                textShadow: '0 4px 32px rgba(9, 11, 14, 0.82)',
              }}
            >
              {act.headline}
            </h2>
            <div
              style={{
                width: 56,
                height: 1,
                background: 'var(--hairline-strong)',
                margin: isMobile ? '12px auto' : '16px auto',
              }}
            />
            <p
              className="mono-label"
              style={{
                fontSize: isMobile ? 9 : 11,
                letterSpacing: isMobile ? '0.24em' : '0.36em',
                color: 'var(--ice-white)',
                opacity: 0.9,
              }}
            >
              {act.subline}
            </p>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
