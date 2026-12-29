/** Analytic grain at three scales; no downloaded textures or image assets. */
export function drawWood(ctx: CanvasRenderingContext2D, size: number) {
  const pixels=ctx.createImageData(size,size),data=pixels.data;
  const hash=(x:number,y:number)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
  const smooth=(v:number)=>v*v*(3-2*v);
  const noise=(x:number,y:number)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=smooth(x-ix),fy=smooth(y-iy);return (hash(ix,iy)*(1-fx)+hash(ix+1,iy)*fx)*(1-fy)+(hash(ix,iy+1)*(1-fx)+hash(ix+1,iy+1)*fx)*fy;};
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const broad=noise(x*.002,y*.008),fine=noise(x*.018,y*.12);
    let warp=y+55*(broad-.5)+14*Math.sin(x*.006+y*.008);
    const dx=(x-size*.62)/5,dy=y-size*.35;
    warp+=Math.exp(-(dx*dx+dy*dy)/3500)*Math.sin(Math.atan2(dy,dx))*15;
    const ring=Math.pow(.5+.5*Math.sin(warp*.105),16),fiber=Math.sin(warp*1.9+fine*2);
    const value=.94-ring*.037+(broad-.5)*.085+fiber*.003+(hash(x,y)-.5)*.008;
    const i=(y*size+x)*4;data[i]=Math.min(255,249*value);data[i+1]=Math.min(255,231*value);data[i+2]=Math.min(255,199*value);data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
}
