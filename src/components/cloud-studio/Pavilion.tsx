'use client';

import { useEffect, useRef, useState } from 'react';
import type { mountPavilion } from './scene/DeskPavilion';

export default function Pavilion({ zh, still, amount, onAmount }: {
  zh: boolean; still: boolean; amount: number; onAmount: (value: number)=>void;
}) {
  const host = useRef<HTMLElement>(null);
  const viewer = useRef<ReturnType<typeof mountPavilion> | null>(null);
  const initial = useRef(amount);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  useEffect(() => {
    let stopped = false;
    const fail = () => { if (!stopped) setStatus('failed'); };
    import('./scene/DeskPavilion').then(({ mountPavilion }) => {
      if (stopped || !host.current) return;
      viewer.current = mountPavilion(host.current, fail);
      viewer.current.separate(initial.current);
      setStatus('ready');
    }).catch(fail);
    return () => { stopped = true; viewer.current?.dispose(); viewer.current = null; };
  }, []);
  function separate(value: number, animated: boolean) {
    onAmount(value);
    viewer.current?.separate(value, animated && !still && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  return <div className="atelier-model">
    {status === 'failed' ? <svg viewBox="0 0 360 230" width="100%" aria-label={zh ? '木构示意图' : 'Timber frame diagram'}>
      <rect x="62" y="204" width="236" height="12" rx="3" fill="#675345"/>
      {[82,145,215,278].map(x => <rect key={x} x={x} y="133" width="9" height="71" fill="#915532"/>)}
      <g transform={`translate(0 ${-33*amount})`} fill="#d79550"><path d="M62 133v-14h236v14zM175 120V95h10v25z"/></g>
      <g transform={`translate(0 ${-77*amount})`} fill="#41515a"><path d="M38 120Q120 114 180 86Q240 114 322 120L300 126H60Z"/></g>
    </svg> : <figure ref={host} aria-label={zh ? '可以拖动旋转的木构模型' : 'Drag to rotate the timber frame'}/>}
    {status === 'loading' && <p role="status" className="model-status">{zh ? '正在搭建木屋…' : 'Building the model…'}</p>}
    <div className="model-controls">
      <span>{status === 'failed' ? zh ? '结构示意' : 'Diagram' : zh ? '拖动旋转' : 'Drag to turn'}</span>
      <input type="range" min={0} max={1} step={.01} value={amount} disabled={status === 'loading'} aria-label={zh ? '拆开木构' : 'Separate the frame'} onChange={e => separate(e.target.valueAsNumber, false)}/>
      <button disabled={status === 'loading'} onClick={() => separate(amount > .5 ? 0 : 1,true)}>{zh ? amount > .5 ? '合起来' : '拆开看' : amount > .5 ? 'Assemble' : 'Lift roof'}</button>
    </div>
    <p className="model-caption">{amount < .2
      ? zh ? '拖动滑块，从屋顶往下看。' : 'Slide to lift the roof.'
      : amount < .7
        ? zh ? '檐下的斗拱把屋檐向外托出。' : 'The brackets extend the eaves beyond the posts.'
        : zh ? '屋顶和梁架抬起来了。转到侧面，顺着梁找下面的柱子。' : 'Turn the model sideways to trace the beams down to the posts.'}</p>
  </div>;
}
