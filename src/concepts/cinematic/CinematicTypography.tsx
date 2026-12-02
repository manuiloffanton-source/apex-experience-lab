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
 * Six bespoke per-act editorial typography compositions — Phase 02.1 Zero-Collision Refinement:
 * Every lockup is placed deliberately inside clean dark negative space of its camera composition
 * (no clumsy dark boxes, no bright metal / wheel / A-pillar intersections on desktop or mobile).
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
          ? 'calc(max(14px, var(--safe-bottom)) + 74px)'
          : 'max(28px, var(--safe-bottom))',
        paddingLeft: 'max(20px, var(--safe-left))',
        paddingRight: isMobile ? 'max(20px, var(--safe-right))' : 88,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <AnimatePresence mode="wait">
        {/* ACT 01 — THE AWAKENING: Monumental lower-center hero cleanly below splitter */}
        {activeActIndex === 0 && (
          <motion.section
            key="act-01"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.42, ease: EASE_CINEMA } }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.18, ease: EASE_CINEMA } }}
            style={{
              marginTop: 'auto',
              textAlign: 'center',
              maxWidth: 780,
              marginLeft: 'auto',
              marginRight: 'auto',
              paddingBottom: isMobile ? 2 : 6,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 8, color: 'var(--chrome)', opacity: 0.85 }}>
              {act.code} · {act.title}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <motion.h1
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.78, ease: EASE_CINEMA }}
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 300,
                  fontSize: isNarrow
                    ? '23px'
                    : isMobile
                      ? 'clamp(25px, 7.2vw, 33px)'
                      : 'clamp(34px, 4.1vw, 56px)',
                  letterSpacing: isMobile ? '0.18em' : '0.24em',
                  lineHeight: 1.06,
                  textTransform: 'uppercase',
                  color: 'var(--ice-white)',
                }}
              >
                {act.headline}
              </motion.h1>
            </div>
            <div
              style={{
                width: 44,
                height: 1,
                background: 'var(--hairline-strong)',
                margin: isMobile ? '10px auto' : '14px auto',
              }}
            />
            <p
              className="mono-label"
              style={{
                fontSize: isMobile ? 9 : 10.5,
                letterSpacing: isMobile ? '0.2em' : '0.32em',
                color: 'var(--chrome)',
              }}
            >
              {act.subline}
            </p>
            {scrollProgress < 0.035 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.72 }}
                transition={{ delay: 1.0, duration: 0.7 }}
                style={{
                  marginTop: isMobile ? 14 : 18,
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

        {/* ACT 02 — THE PERSPECTIVE: Asymmetric upper-left architectural lockup in pure dark void */}
        {activeActIndex === 1 && (
          <motion.section
            key="act-02"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.38, ease: EASE_CINEMA } }}
            exit={{ opacity: 0, x: -12, transition: { duration: 0.18, ease: EASE_CINEMA } }}
            style={{
              marginTop: isMobile ? 10 : 26,
              maxWidth: isMobile ? 280 : 460,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 9, color: 'var(--titanium)' }}>
              {act.code} / 06 — {act.title}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 300,
                fontSize: isNarrow
                  ? '21px'
                  : isMobile
                    ? '26px'
                    : 'clamp(30px, 3.5vw, 50px)',
                letterSpacing: '0.16em',
                lineHeight: 1.08,
                textTransform: 'uppercase',
                color: 'var(--ice-white)',
              }}
            >
              {act.headline}
            </h2>
          </motion.section>
        )}

        {/* ACT 03 — THE SURFACE: Desktop lower-right dark shadow; Mobile upper-left dark void (zero A-pillar overlap!) */}
        {activeActIndex === 2 && (
          <motion.section
            key="act-03"
            initial={{ opacity: 0, x: isMobile ? -14 : 16 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.38, ease: EASE_CINEMA } }}
            exit={{ opacity: 0, x: isMobile ? -10 : 12, transition: { duration: 0.18, ease: EASE_CINEMA } }}
            style={{
              marginTop: isMobile ? 10 : 'auto',
              marginBottom: isMobile ? 0 : 18,
              marginLeft: isMobile ? 0 : 'auto',
              textAlign: isMobile ? 'left' : 'right',
              maxWidth: isMobile ? 245 : 440,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 9, color: 'var(--chrome)' }}>
              {act.code} / 06 — {act.title}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 300,
                fontSize: isNarrow
                  ? '20px'
                  : isMobile
                    ? '24px'
                    : 'clamp(28px, 3.4vw, 48px)',
                letterSpacing: '0.16em',
                lineHeight: 1.08,
                textTransform: 'uppercase',
                color: 'var(--ice-white)',
              }}
            >
              {act.headline}
            </h2>
          </motion.section>
        )}

        {/* ACT 04 — THE PRECISION: Clean lower-left catalog layout on pure dark floor below wheel */}
        {activeActIndex === 3 && (
          <motion.section
            key="act-04"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.38, ease: EASE_CINEMA } }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.18, ease: EASE_CINEMA } }}
            style={{
              marginTop: 'auto',
              maxWidth: isMobile ? 310 : 540,
              paddingBottom: isMobile ? 2 : 6,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 7, color: 'var(--chrome)', opacity: 0.78 }}>
              {act.code} / 06 — {act.title}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 300,
                fontSize: isNarrow
                  ? '20px'
                  : isMobile
                    ? '24px'
                    : 'clamp(26px, 3.0vw, 42px)',
                letterSpacing: '0.16em',
                lineHeight: 1.08,
                textTransform: 'uppercase',
                color: 'var(--ice-white)',
                marginBottom: 11,
              }}
            >
              {act.headline}
            </h2>
            {act.specs && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: isMobile ? '5px 12px' : '6px 20px',
                  paddingTop: 9,
                  borderTop: '1px solid var(--hairline)',
                }}
              >
                {act.specs.map((spec) => (
                  <span
                    key={spec}
                    className="mono-label"
                    style={{
                      fontSize: isMobile ? 8.5 : 9.5,
                      color: 'var(--chrome)',
                      opacity: 0.86,
                    }}
                  >
                    {spec}
                  </span>
                ))}
              </div>
            )}
          </motion.section>
        )}

        {/* ACT 05 — THE CHARACTER: Desktop upper-right pure dark architectural void; Mobile upper-left dark void */}
        {activeActIndex === 4 && (
          <motion.section
            key="act-05"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.38, ease: EASE_CINEMA } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.18, ease: EASE_CINEMA } }}
            style={{
              marginTop: isMobile ? 8 : 22,
              marginLeft: isMobile ? 0 : 'auto',
              textAlign: isMobile ? 'left' : 'right',
              maxWidth: isMobile ? 265 : 420,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 8, color: 'var(--chrome)', opacity: 0.78 }}>
              {act.code} / 06 — {act.title}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 300,
                fontSize: isNarrow
                  ? '20px'
                  : isMobile
                    ? '24px'
                    : 'clamp(26px, 2.9vw, 40px)',
                letterSpacing: '0.15em',
                lineHeight: 1.09,
                textTransform: 'uppercase',
                color: 'var(--ice-white)',
              }}
            >
              {act.headline}
            </h2>
          </motion.section>
        )}

        {/* ACT 06 — THE ATELIER: Monumental centered finale resting cleanly on dark foreground floor */}
        {activeActIndex === 5 && (
          <motion.section
            key="act-06"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.44, ease: EASE_CINEMA } }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.18, ease: EASE_CINEMA } }}
            style={{
              marginTop: 'auto',
              textAlign: 'center',
              maxWidth: 800,
              marginLeft: 'auto',
              marginRight: 'auto',
              paddingBottom: isMobile ? 2 : 6,
            }}
          >
            <div className="mono-label" style={{ marginBottom: 8, color: 'var(--chrome)' }}>
              {act.code} / 06 — {act.title}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 300,
                fontSize: isNarrow
                  ? '21px'
                  : isMobile
                    ? 'clamp(23px, 6.6vw, 30px)'
                    : 'clamp(30px, 3.6vw, 50px)',
                letterSpacing: isMobile ? '0.16em' : '0.22em',
                lineHeight: 1.06,
                textTransform: 'uppercase',
                color: 'var(--ice-white)',
              }}
            >
              {act.headline}
            </h2>
            <div
              style={{
                width: 48,
                height: 1,
                background: 'var(--hairline-strong)',
                margin: isMobile ? '10px auto' : '12px auto',
              }}
            />
            <p
              className="mono-label"
              style={{
                fontSize: isMobile ? 9 : 10.5,
                letterSpacing: isMobile ? '0.22em' : '0.34em',
                color: 'var(--ice-white)',
                opacity: 0.88,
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
