import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import HillLife from '../studio/HillLife';
import Signature from './Signature';
import './home-ending.css';

export default function HomeEnding({ locale }: { locale: string }) {
  const zh = locale === 'zh';
  return <>
    <div className="farewell-sky" aria-hidden="true">
      <div className="farewell-window"><div className="farewell-panorama">
        <Image alt="" src="/images/summit/trail.webp" fill unoptimized />
        <Image className="farewell-dawn" alt="" src="/images/summit/dawn.webp" fill unoptimized />
        <Image className="farewell-evening" alt="" src="/images/summit/starlight.webp" fill unoptimized />
        <HillLife />
        <div className="farewell-lantern" />
        <div className="farewell-sun" />
        <div className="farewell-lights">
          {Array.from({ length: 28 }, (_, i) => <i key={i} style={{
            left: `${(31.22 * i) % 100}%`, top: `${63 + (i * 7.5) % 31}%`,
            animationDuration: `${4.5 + i % 6}s`, animationDelay: `${-i * 1.7}s`,
          }} />)}
        </div>
      </div></div>
      <span className="farewell-star" />
    </div>
    <div className="farewell-copy">
      <figure>
        <blockquote>
          <span>{zh ? '心如工画师，' : 'The mind is like a master painter,'}</span>
          {zh ? null : ' '}
          <span>{zh ? '能画诸世间。' : 'able to paint countless worlds.'}</span>
        </blockquote>
        <figcaption><cite>{zh ? '《华严经》' : 'The Avatamsaka Sutra'}</cite></figcaption>
      </figure>
      <Link href="/about" aria-label={zh ? '关于 Darren' : 'About Darren'}><Signature /></Link>
    </div>
    <Link className="farewell-return" href="#main-content" aria-label={zh ? '回到顶部' : 'Back to top'}>
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M12 21V3M4 11l8-8 8 8"/>
      </svg>
    </Link>
  </>;
}
