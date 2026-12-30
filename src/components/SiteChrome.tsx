'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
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
  const router = useRouter();
  useEffect(() => {
    // Chrome can create a stateless entry when a fragment is edited in the
    // address bar. Register that entry without adding a second Back step.
    const restore = (event: PopStateEvent) => {
      if (event.state === null) router.replace(window.location.href, { scroll: false });
    };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [router]);

  useEffect(() => {
    if (document.documentElement.dataset.summitGreeting) return;
    document.documentElement.dataset.summitGreeting = '1';
    const zh = document.documentElement.lang.startsWith('zh');
    const note = zh
      ? '很高兴在这里遇见你。\n\n我一直觉得，创造是一件很有意思的事情。\n从一个念头开始，经过无数次尝试，最终让一个原本不存在的东西，出现在这个世界上。\n\n也希望你能享受这个过程。\n\nDarren'
      : 'I’m glad we met here.\n\nWhat I love about making things is how it starts with a thought.\nAfter countless attempts, something exists in the world that wasn’t there before.\n\nI hope you enjoy that process, too.\n\nDarren';
    console.info('%c✦  Darren Su   /   云间造物所  %c\n%s\n%s',
      'color:#fff5d8;background:#183e59;padding:5px 10px;border-radius:14px;font-weight:bold',
      'font:14px/1.9 system-ui', note, new URL(zh ? '/zh/studio' : '/en/studio', location.origin).href);
  }, []);
  const immersive = usePathname() === '/studio';
  return <StudioSettings>
    {!immersive && <SpatialHeader blogLocalesBySlug={blogLocalesBySlug} />}
    {children}
    {!immersive && <SpatialFooter />}
  </StudioSettings>;
}
