'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import type { Entry } from '@/lib/portfolio/directory-types';

export type TownCard = Pick<
  Entry,
  'id' | 'name' | 'intro' | 'image' | 'alt' | 'byline' | 'action' | 'url' | 'path' | 'theme'
>;

export default function TownAlbum({ zh, towns }: { zh: boolean; towns: TownCard[] }) {
  const [index, select] = useState(0);
  const entry = towns[index];
  return (
    <section className="town-album">
      <h2 id="desk-heading">{zh ? '三座像素小镇' : 'Three pixel towns'}</h2>
      <div className="town-stops" role="group" aria-label={zh ? '选一座小镇' : 'Choose a town'}>
        {towns.map((town, i) => (
          <button key={town.id} aria-pressed={i === index} onClick={() => select(i)}>
            {town.theme}
          </button>
        ))}
      </div>
      <div className="town-postcard" key={entry.id}>
        <figure>
          <Image src={entry.image} alt={entry.alt} fill unoptimized loading="eager" />
          <figcaption>
            0{index + 1} / 0{towns.length}
          </figcaption>
        </figure>
        <div aria-live="polite" aria-atomic="true">
          <h3>{entry.name}</h3>
          <small>{entry.byline}</small>
          <p>{entry.intro}</p>
        </div>
      </div>
      {entry.url && (
        <a className="atelier-action" href={entry.url} target="_blank" rel="noopener noreferrer">
          {entry.action} <span>↗</span>
        </a>
      )}
      <Link className="atelier-more" href={entry.path}>
        {zh ? '看看这座小镇的来历' : 'The story behind this town'} →
      </Link>
    </section>
  );
}
