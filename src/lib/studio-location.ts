import { studioZoneHrefs } from '@/lib/site-config';
import type { StudioLighting, StudioZone } from '@/components/studio/types';

export type StudioLocation = {
  zone: StudioZone;
  lighting: StudioLighting;
};

// Only apply the clock at entry. Scrolling and crossing midnight must not
// change the chosen theme while someone is reading.
export function openingLight(hour: number, saved: string | null, atHome: boolean): StudioLighting {
  if (saved === 'day' || saved === 'evening') return saved;
  return atHome && (hour >= 18 || hour < 6) ? 'evening' : 'day';
}

export function getStudioLocation(url: URL): StudioLocation {
  const hash = url.hash.slice(1);

  return {
    zone: hash === 'work' || hash === 'build' || hash === 'notes' ? hash : 'overview',
    lighting: url.searchParams.get('light') === 'evening' ? 'evening' : 'day',
  };
}

export function updateStudioLocation(url: URL, patch: Partial<StudioLocation>): URL {
  const current = getStudioLocation(url);
  const zone = patch.zone ?? current.zone;
  const lighting = patch.lighting ?? current.lighting;
  const updated = new URL(url.href);

  updated.hash = zone === 'overview' ? '' : zone;
  if (lighting === 'evening') {
    updated.searchParams.set('light', 'evening');
  } else {
    updated.searchParams.delete('light');
  }

  return updated;
}

export function getStudioHref(state: StudioLocation): string {
  const query = state.lighting === 'evening' ? '?light=evening' : '';
  const hash = state.zone === 'overview' ? '' : `#${state.zone}`;

  return `/studio${query}${hash}`;
}

export function getStudioDestination(zone: Exclude<StudioZone, 'overview'>, lighting: StudioLighting) {
  const [path, hash] = studioZoneHrefs[zone].split('#');
  return `${path}${lighting === 'evening' ? '?light=evening' : ''}${hash ? `#${hash}` : ''}`;
}
