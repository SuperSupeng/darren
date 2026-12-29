import * as T from 'three';
import { Kit, random } from './kit';

/** Three folded silk panels make a quiet backdrop to the objects on the workbench. */
export function PaperScreens(k: Kit) {
  const group = new T.Group(); group.name = 'BambooScreen'; group.userData.zone = 'products';
  const m = k.palette, rand = random(902);
  for(let panel=0;panel<3;panel++) {
    const leaf = new T.Group(); leaf.position.set(3.45+panel*.57,.14,-3.98+(panel%2)*.13);leaf.rotation.y=panel%2?.23:-.23;group.add(leaf);
    const ink=k.material('#eee7d8',.95);ink.map=k.texture((ctx,s)=>{
      ctx.fillStyle='#e7deca';ctx.fillRect(0,0,s,s);
      for(let i=0;i<6000;i++){ctx.fillStyle=i%2?'#565e4310':'#fff8e312';ctx.fillRect(rand()*s,rand()*s,1,3);}
      ctx.lineCap='round';
      for(let stem=0;stem<2;stem++) {
        const x=s*(.25+stem*.42), lean=(rand()-.5)*s*.3;
        ctx.strokeStyle='#5b665683';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,s);ctx.quadraticCurveTo(x+lean*.5,s*.5,x+lean,-s*.1);ctx.stroke();
        for(let joint=1;joint<6;joint++) {
          const y=s*joint/6, xx=x+lean*(1-y/s);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(xx-4,y);ctx.lineTo(xx+4,y-1);ctx.stroke();
          for(let j=0;j<5;j++){const angle=(j/4-.5)*1.4+(joint%2?-.7:3.8),length=30+rand()*35;ctx.fillStyle='#4a594c88';ctx.beginPath();ctx.moveTo(xx,y);ctx.quadraticCurveTo(xx+Math.cos(angle+.22)*length*.7,y+Math.sin(angle+.22)*length*.7,xx+Math.cos(angle)*length,y+Math.sin(angle)*length);ctx.quadraticCurveTo(xx+Math.cos(angle-.08)*length*.6,y+Math.sin(angle-.08)*length*.6,xx,y);ctx.fill();}
        }
      }
      if(panel===2){ctx.fillStyle='#986650';ctx.fillRect(s*.79,s*.77,s*.07,s*.09);}
    },512);
    k.block(leaf,[0,1.02,0],[.52,1.8,.034],ink);
    for(const x of [-.29,.29]) k.block(leaf,[x,1.04,0],[.035,2.04,.055],m.wood);
    for(const y of [.17,1.95]) k.block(leaf,[0,y,0],[.61,.035,.055],m.wood);
    for(const x of [-.29,.29]) k.block(leaf,[x,.04,0],[.12,.07,.34],m.wood);
  }
  k.batch(group);return {group};
}
