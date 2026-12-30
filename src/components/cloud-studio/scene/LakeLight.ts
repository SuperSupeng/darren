import * as T from 'three';
import type { Kit } from './kit';

// The exterior is a single opaque pass. Both the painted light and the reflection
// use the same vertex buffers, without a second camera or a full-screen effect.
export function lakeLight(kit: Kit) {
  const uniforms = { dusk: { value: 0 }, seconds: { value: 0 } };
  const surface = (mirror: boolean) =>
    kit.ownMaterial(
      new T.ShaderMaterial({
        uniforms,
        side: T.DoubleSide,
        vertexShader: `
      attribute vec4 pigment;
      varying vec3 tint;
      varying vec3 at;
      varying float board;
      uniform float dusk;
      void main(){
        vec3 p = position;
        at = p;
        vec3 dark = pigment.rgb * vec3(.28,.365,.545) + vec3(.018,.041,.10);
        board = max(-pigment.w,0.);
        tint = mix(pigment.rgb, mix(dark, vec3(1.,.62,.24) + .26 * pigment.rgb, max(0.,pigment.w)), dusk);
        ${mirror ? 'p.y = -1.6 - p.y;' : ''}
        vec4 view = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * view;
      }`,
        fragmentShader: `
      varying vec3 tint;
      varying vec3 at;
      varying float board;
      uniform float dusk, seconds;
      void main(){
        vec3 mist = mix(vec3(.99,.89,.71),vec3(.36,.50,.64),dusk);
        vec3 color = mix(tint, mist, smoothstep(30.,155.,length(at.xz))*.84);
        vec2 q=at.xz;
        float softLight=exp(-.72*distance(vec2(abs(q.x),q.y), vec2(1.54,11.2+2.1*clamp(floor((q.y-10.15)/2.1),0.,3.))));
        softLight+=exp(-1.1*length(vec3(abs(q.x+2.8)-1.53,at.y-1.54,q.y-7.65)));
        softLight+=exp(-.56*length(vec3(abs(q.x-8.8)-1.87,at.y-2.2,abs(q.y-8.5)-2.4)));
        softLight+=exp(-.84*length(vec3(abs(q.x)-3.45,at.y-3.2,q.y+2.23)));
        vec2 room=abs(vec2(abs(q.x)-8.2,q.y+1.1))-vec2(2.8,3.9);
        float shadow=smoothstep(-.8,.4,max(room.x,room.y))*smoothstep(.1,1.,length(vec2(q.x+10.65,q.y-8.2))*.35);
        float foot=1.-smoothstep(.12,1.4,at.y);
        float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        float grain=(noise-.5)*.038;
        if(length(q)<54.){
          color*=1.-foot*(.15+.22*(1.-shadow))*(1.-smoothstep(16.,20.,length(q)));
          color*=.91+.07*sin(q.x*1.14+q.y*.52+at.y)+.06*cos(at.z*1.32-q.x);
          if(board>.5){
            // Grain and light through the lattice stay attached to the timber
            // as the visitor walks. Fade fine detail in distant views.
            float closeUp=1.-smoothstep(7.,18.,distance(cameraPosition,at));
            float grainPhase=q.y*83.+2.*sin(q.x*2.+q.y*5.)+.65*sin(q.x*6.);
            vec2 edge=abs(vec2(q.x,q.y+6.9))-vec2(3.8,4.1);
            float wall=min(max(edge.x,edge.y),max(room.x,room.y));
            float bars=abs(fract(2.65*(q.x-.42*q.y))-.5);
            float sun=smoothstep(.05,.14,bars)*smoothstep(-3.,-.7,wall)*(1.-smoothstep(-.1,.12,wall));
            color*=1.-.27*smoothstep(-.68,.06,wall)+closeUp*(.022*sin(grainPhase)+.013*sin(grainPhase*2.8));
            color+=vec3(.14,.105,.06)*sun*(1.-dusk)*closeUp;
          }
          color+=softLight*vec3(.58,.265,.064)*(.14+dusk*.86);
          color+=.068*vec3(1.,.58,.23)*(1.-dusk)*smoothstep(1.,8.,at.y);
        }else{
          float cloud=(1.-smoothstep(-2.,13.,at.y+1.74*sin(at.x*.26)))*.6;
          color=mix(color,mist,cloud);
        }
        color+=grain;
        ${
          mirror
            ? `
        float y=gl_FragCoord.y;
        float w=sin(.14*y+seconds*.93)+.65*sin(.32*y+gl_FragCoord.x*.018-seconds*1.4);
        float edge=smoothstep(.8,1.65,w);
        vec3 water=mix(vec3(.18,.48,.49),vec3(.065,.16,.24),dusk);
        color=mix(water,color,.41+.11*w);
        color+=edge*vec3(.12,.135,.13)*(1.-.55*dusk);
        `
            : ''
        }
        gl_FragColor=vec4(color,1.);
      }`,
      }),
    );
  const sky = kit.ownMaterial(
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 pos=projectionMatrix * vec4(mat3(viewMatrix)*position,1.);
        gl_Position=pos.xyww;
      }`,
      fragmentShader: `
      varying vec3 ray;
      uniform float dusk, seconds;
      float hash(vec2 p){return fract(sin(dot(p,vec2(88.33,41.27)))*41235.937);}
      void main(){
        vec3 v = normalize(ray);
        float h = abs(v.y);
        float phase=atan(v.x,-v.z);
        bool water=v.y<0.;
        float f=seconds*.45;
        float ripple=sin(970.*h+phase*7.+f*1.7)+.6*sin(1920.*h-phase*16.-f*2.5)+.33*sin(3910.*h+phase*40.+f*2.);
        if(water) h+=.004*ripple;
        vec3 haze=mix(vec3(1.,.905,.732),vec3(.61,.49,.56),dusk);
        vec3 zenith=mix(vec3(.25,.645,.76),vec3(.038,.105,.23),dusk);
        vec3 col=mix(haze,zenith,smoothstep(-.05,.385,h));
        vec3 sun=normalize(vec3(.018,.143,-1.));
        float dist=distance(vec3(v.x,h,v.z),sun);
        col+=vec3(.54,.27,.06)*exp(-dist*6.)*(1.-dusk*.76);
        vec2 cell=vec2(phase,h)*155.;
        float stars=step(.984,hash(floor(cell)))*(1.-smoothstep(.03,.19,length(fract(cell)-.5)));
        col+=dusk*stars*(.65+.22*sin(f*3.+cell.x));
        col=mix(col,vec3(1.,.99,.865),1.-smoothstep(.032,.034,dist));
        float mist=sin(h*168.+sin(phase*17.+f*.1)*1.85+phase*13.)+sin(h*351.+phase*14.-f*.4);
        col=mix(col,haze,.19*smoothstep(.5,1.8,mist)*(1.-smoothstep(0.,.4,h)));
        if(water){
          vec3 lake=mix(vec3(.13,.40,.425),vec3(.023,.122,.18),dusk);
          col=mix(col,lake,.23+.74*smoothstep(.02,.44,h));
          col+=smoothstep(.86,1.93,ripple)*(.04+.5*exp(-dist*9.));
        }
        gl_FragColor=vec4(col,1.);
      }`,
    }),
  );
  const dome = new T.Mesh(kit.geometry(new T.SphereGeometry(2, 32, 20)), sky);
  dome.frustumCulled = false;
  dome.renderOrder = 9;
  return { dome, uniforms, matte: surface(false), reflection: surface(true) };
}
