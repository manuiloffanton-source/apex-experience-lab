import { lazy, Suspense, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { detectWebGLSupport, QualityMode, resolveQuality } from './core/quality';
import { useViewport } from './core/useViewport';
import { LabIndex } from './pages/LabIndex';

// Strictly isolated lazy-loaded concept bundles
const EmergenceConcept = lazy(
  () => import('./concepts/emergence/EmergenceConcept')
);
const LiquidGenesisConcept = lazy(
  () => import('./concepts/liquid-genesis/LiquidGenesisConcept')
);
const ChromeChamberConcept = lazy(
  () => import('./concepts/chrome-chamber/ChromeChamberConcept')
);
const CinematicConcept = lazy(
  () => import('./concepts/cinematic/CinematicConcept')
);
const PhotorealismLabPage = lazy(
  () => import('./concepts/photorealism-lab/PhotorealismLabPage')
);

function RouteLoadingScreen() {
  return (
    <div
      style={{
        width: '100vw',
        height: '100dvh',
        backgroundColor: 'var(--obsidian)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
      }}
    >
      <span
        className="display-title"
        style={{ fontSize: 16, letterSpacing: '0.38em' }}
      >
        APEX
      </span>
      <span className="mono-label">INITIALIZING STUDIO SCENE</span>
    </div>
  );
}

export function App() {
  const viewport = useViewport();
  const [qualityMode, setQualityMode] = useState<QualityMode>('auto');
  const webglSupported = useMemo(() => detectWebGLSupport(), []);

  const resolvedQuality = useMemo(
    () =>
      resolveQuality(
        qualityMode,
        viewport.isMobile,
        viewport.prefersReducedMotion,
        webglSupported
      ),
    [qualityMode, viewport.isMobile, viewport.prefersReducedMotion, webglSupported]
  );

  const defaultRoute = import.meta.env.VITE_DEFAULT_ROUTE;

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Suspense fallback={<RouteLoadingScreen />}>
        <Routes>
          <Route
            path="/"
            element={
              defaultRoute === '/photorealism-lab' ? (
                <Navigate to="/photorealism-lab" replace />
              ) : defaultRoute === '/cinematic' ? (
                <Navigate to="/cinematic" replace />
              ) : (
                <LabIndex
                  qualityMode={qualityMode}
                  resolvedQuality={resolvedQuality}
                  onQualityChange={setQualityMode}
                  viewport={viewport}
                />
              )
            }
          />
          <Route
            path="/lab"
            element={
              <LabIndex
                qualityMode={qualityMode}
                resolvedQuality={resolvedQuality}
                onQualityChange={setQualityMode}
                viewport={viewport}
              />
            }
          />
          <Route
            path="/emergence"
            element={
              <EmergenceConcept
                qualityMode={qualityMode}
                resolvedQuality={resolvedQuality}
                onQualityChange={setQualityMode}
                viewport={viewport}
              />
            }
          />
          <Route
            path="/liquid-genesis"
            element={
              <LiquidGenesisConcept
                qualityMode={qualityMode}
                resolvedQuality={resolvedQuality}
                onQualityChange={setQualityMode}
                viewport={viewport}
              />
            }
          />
          <Route
            path="/chrome-chamber"
            element={
              <ChromeChamberConcept
                qualityMode={qualityMode}
                resolvedQuality={resolvedQuality}
                onQualityChange={setQualityMode}
                viewport={viewport}
              />
            }
          />
          <Route
            path="/cinematic"
            element={
              <CinematicConcept
                qualityMode={qualityMode}
                resolvedQuality={resolvedQuality}
                onQualityChange={setQualityMode}
                viewport={viewport}
              />
            }
          />
          <Route
            path="/photorealism-lab"
            element={
              <PhotorealismLabPage
                qualityMode={qualityMode}
                resolvedQuality={resolvedQuality}
                onQualityChange={setQualityMode}
                viewport={viewport}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
