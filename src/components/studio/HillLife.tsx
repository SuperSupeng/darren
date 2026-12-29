'use client';

import { useEffect, useRef } from 'react';
import { useStudioSettings } from '../spatial/StudioSettings';
import { startMeadow } from './meadow';

export default function HillLife() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { still } = useStudioSettings();
  useEffect(() => {
    const surface = canvas.current;
    const root = surface?.closest<HTMLElement>('.studio-stage, .home-ending');
    if (!surface || !root) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop: (() => void) | undefined;
    const sync = () => {
      stop?.();
      stop = startMeadow(surface, root, !still && !query.matches);
    };
    sync();
    query.addEventListener('change', sync);
    return () => { stop?.(); query.removeEventListener('change', sync); };
  }, [still]);
  return <canvas className="summit-meadow" aria-hidden="true" ref={canvas} />;
}
