'use client';

import { Suspense, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { groups } from '@/lib/portfolio/directory-types';

type Props = { href: string; className: string; children: ReactNode };

function FilteredLink({ href, ...props }: Props) {
  const from = useSearchParams()?.get('from');
  const group = groups.find((key) => key === from);
  return <Link {...props} href={group ? `/projects#index-${group}` : href} />;
}

export default function DirectoryBackLink(props: Props) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <FilteredLink {...props} />
    </Suspense>
  );
}
