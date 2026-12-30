import type { RefObject } from 'react';
import type { getStudioPhotos } from '@/lib/portfolio';

export type StudioZone = 'overview' | 'work' | 'build' | 'notes';
export type StudioFocusZone = Exclude<StudioZone, 'overview'>;
export type StudioLighting = 'day' | 'evening';

export type StudioSceneProps = {
  zone: StudioZone;
  onSelect: (zone: StudioZone) => void;
  reducedMotion: boolean;
  onReady: () => void;
  onFailure: () => void;
  lighting: StudioLighting;
  highlightedZone: StudioFocusZone | null;
  onHover: (zone: StudioFocusZone | null) => void;
  hotspotRoot: RefObject<HTMLDivElement | null>;
  presentation?: 'room' | 'portal';
  viewAngle?: number;
  onViewAngleChange?: (angle: number) => void;
};

export type StudioItem = {
  id: string;
  title: string;
  description: string;
  image: string;
  href: string;
  external?: boolean;
  meta?: string;
  seriesLabel?: string;
};

export type StudioContent = {
  work: ReturnType<typeof getStudioPhotos>;
  build: StudioItem[];
  notes: StudioItem[];
};
