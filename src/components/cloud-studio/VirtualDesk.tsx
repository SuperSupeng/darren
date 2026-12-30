'use client';

import { useEffect, useRef, useState } from 'react';
import { stations, type Station } from './workbench';
import type { DeskState, mountTimberRoom } from './scene/TimberRoom';

type Props = DeskState & {
  zh: boolean;
  labels: Record<Station,string>;
  visit: (id:Station)=>void;
  leave: ()=>void;
};

export default function VirtualDesk({ zh, labels, visit, leave, still, night, station, lift }:Props) {
  const host=useRef<HTMLDivElement>(null);
  const controller=useRef<ReturnType<typeof mountTimberRoom> | null>(null);
  const current=useRef<DeskState>({still,night,station,lift});
  const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
  useEffect(()=>{
    current.current={still,night,station,lift};
    controller.current?.sync(current.current);
  },[still,night,station,lift]);
  useEffect(()=>{
    let active=true;
    const failed=()=>{
      if (!active) return;
      clearTimeout(timeout);
      active=false;
      controller.current?.dispose();
      controller.current=null;
      setStatus('error');
    };
    const timeout = window.setTimeout(failed, 25000);
    import('./scene/TimberRoom').then(({mountTimberRoom})=>{
      if(!active || !host.current) return;
      controller.current=mountTimberRoom(host.current,current.current,()=>{ clearTimeout(timeout); if(active) setStatus('ready'); },failed,visit);
    }).catch(failed);
    return ()=>{
      clearTimeout(timeout);
      active=false;
      controller.current?.dispose();
      controller.current=null;
    };
  },[visit]);

  return <section className="virtual-desk" ref={host} data-status={status} aria-label={zh?'三维书桌':'3D desk'}>
    <h1 className="sr-only">{zh?'云间造物所':'Mountain Studio'}</h1>
    <canvas aria-hidden="true" />
    {stations.map(id=><button key={id} className="atelier-pin" data-object={id}
      aria-haspopup="dialog" onClick={()=>visit(id)} aria-label={labels[id]}>
      <i aria-hidden="true"/><span>{labels[id]}</span>
    </button>)}
    <div className="desk-controls">
      {status==='error' && <button onClick={leave}>← {zh?'返回全景':'Panorama'}</button>}
      {status==='ready' && <>
        <span>{zh?'拖动环顾，点击物件':'Drag to look around · Select an object'}</span>
        <button aria-label={zh?'拉远':'Zoom out'} onClick={()=>controller.current?.zoom(.87)}>−</button>
        <button onClick={()=>controller.current?.zoom(0)}>{zh?'回正':'Reset'}</button>
        <button aria-label={zh?'拉近':'Zoom in'} onClick={()=>controller.current?.zoom(1.15)}>+</button>
      </>}
    </div>
    {status!=='ready' && <p role="status">
      {status==='loading' ? (zh?'正在打开 3D 书桌…':'Opening the desk…') :
        (zh?'暂时无法打开 3D 书桌，可以回到全景继续体验。':'3D is unavailable. Return to the panorama to explore all six objects.')}
    </p>}
  </section>;
}
