'use client';

import { useEffect, type ReactNode } from 'react';
import { StudioSettings } from '@/components/spatial/StudioSettings';
import SpatialHeader from '@/components/spatial/SpatialHeader';
import SpatialFooter from '@/components/spatial/SpatialFooter';
import '@/components/spatial/spatial.css';
import '@/components/spatial/objects.css';
import '@/components/spatial/immersive.css';
import '@/components/spatial/inner-journey.css';
import { usePathname } from '@/i18n/navigation';

type Props = {
  children: ReactNode;
  blogLocalesBySlug: Record<string, string[]>;
};

export default function SiteChrome({ children, blogLocalesBySlug }: Props) {
  useEffect(() => {
    if (document.documentElement.dataset.summitGreeting) return;
    document.documentElement.dataset.summitGreeting = '1';
    const zh = document.documentElement.lang.startsWith('zh');
    const note = zh
      ? '你找到了通向山顶的另一条路。\n做一点有意义的事，帮一些人。\n如果你也在做什么有意思的东西，欢迎来小院坐坐。'
      : 'You found the other door to the mountain.\nDo something meaningful. Help a few people.\nBuilding something? Come sit in the courtyard.';
    console.info('%c✦  Darren Su   /   云间造物所  %c\n%s\n%s',
      'color:#fff5d8;background:#183e59;padding:5px 10px;border-radius:14px;font-weight:bold',
      'font:14px/1.9 system-ui', note, new URL(zh ? '/zh/studio#courtyard' : '/en/studio#courtyard', location.origin).href);
  }, []);
  const immersive = usePathname() === '/studio';
  return <StudioSettings>
    {!immersive && <SpatialHeader blogLocalesBySlug={blogLocalesBySlug} />}
    {children}
    {!immersive && <SpatialFooter />}
  </StudioSettings>;
}
