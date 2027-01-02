import*as p from"three";import{DT as q}from"../../core/const.js";import{raw as B}from"./color.js";import{PF as b}from"./particles.js";const A={circle:0,ring:1,rect:2,line:3,cone:4},I="varying vec2 vP; uniform vec2 uExt; uniform float uOff; void main(){ vP = vec2(position.x * uExt.x, position.z * uExt.y + uOff); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",R=`precision highp float; varying vec2 vP; uniform float uShape; uniform vec4 uA; uniform float uArc; uniform float uProg; uniform float uState; uniform float uFire; uniform vec3 uColor; uniform float uAlpha; uniform float uTime; uniform float uTeam;
float sdBox(vec2 p, vec2 b){ vec2 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
void main(){
  vec2 p = vP; float d; float f; float L = length(p);
  if (uShape < 0.5) { d = L - uA.x; f = L / max(uA.x, 0.01); }
  else if (uShape < 1.5) { float ri = min(uA.y, uA.x), ro = max(uA.y, uA.x); d = max(L - ro, ri - L); f = (L - ri) / max(ro - ri, 0.01); }
  else if (uShape < 2.5) { d = sdBox(p, vec2(uA.z, uA.w) * 0.5); f = abs(p.y) / max(uA.w * 0.5, 0.01); }
  else if (uShape < 3.5) { d = sdBox(p - vec2(0.0, uA.w * 0.5), vec2(uA.z, uA.w) * 0.5); f = p.y / max(uA.w, 0.01); }
  else { float ang = atan(p.x, p.y); float hw = uArc * 0.5; float dl = L - uA.x; float da = (abs(ang) - hw); float de = da > 0.0 ? L * sin(min(da, 1.5707)) : da * L; d = max(dl, de); f = L / max(uA.x, 0.01); }
  float aa = max(fwidth(d), 0.02);
  float inside = 1.0 - smoothstep(-aa, aa, d);
  float edge = 1.0 - smoothstep(0.0, 0.11 + aa, abs(d + 0.06));
  float glowOut = (1.0 - smoothstep(0.0, 0.45, d)) * step(0.0, d) * 0.5;
  vec3 col = uColor; float a = 0.0; float add = 0.0;
  if (uState < 0.5) {
    float pulse = 0.72 + 0.28 * sin(uTime * (7.0 + uProg * 16.0));
    float filled = step(f, uProg) * inside;
    float front = (1.0 - smoothstep(0.0, 0.07, abs(f - uProg))) * inside * step(0.02, uProg);
    a = inside * 0.17 + filled * (0.26 + 0.2 * uProg) + edge * 0.9 * pulse;
    add = edge * 0.6 * pulse + front * 0.9 + glowOut * 0.6 * pulse + filled * 0.12;
  } else {
    float stripes = 0.5 + 0.5 * sin((p.x + p.y) * 5.0 - uTime * 5.0);
    a = inside * (0.3 + 0.12 * stripes) + edge * 0.75;
    add = inside * 0.18 * stripes + edge * 0.5;
  }
  a += inside * uFire * 0.5; add += (inside * 0.55 + edge) * uFire * 0.9;
  col = mix(col, vec3(1.0), uFire * 0.4);
  a *= uAlpha * mix(0.6, 1.0, uTeam); add *= uAlpha * mix(0.6, 1.0, uTeam);
  a = clamp(a, 0.0, 1.0);
  float drk = (1.0 - smoothstep(0.0, 0.12 + aa, abs(d - 0.17))) * step(0.0, d) * uTeam * uAlpha * (1.0 - uFire);
  gl_FragColor = vec4(col * (a + add), min(1.0, a * 0.62 + drk * 0.45));
}`;function j(w,F){const P=new p.PlaneGeometry(1,1);P.rotateX(-Math.PI/2);const S=new p.ShaderMaterial({uniforms:{uExt:{value:new p.Vector2(1,1)},uOff:{value:0},uShape:{value:0},uA:{value:new p.Vector4},uArc:{value:1},uProg:{value:0},uState:{value:0},uFire:{value:0},uColor:{value:new p.Color(1,.3,.2)},uAlpha:{value:1},uTime:{value:0},uTeam:{value:1}},vertexShader:I,fragmentShader:R,transparent:!0,depthWrite:!1,depthTest:!0,blending:p.CustomBlending,blendSrc:p.OneFactor,blendDst:p.OneMinusSrcAlphaFactor,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});S.extensions={derivatives:!0};const y=[],v=new Map;let M=0;function O(){let a=y.pop();if(!a){const r=new p.Mesh(P,S.clone());r.frustumCulled=!1,r.renderOrder=2,r.matrixAutoUpdate=!0,a={mesh:r,u:r.material.uniforms,id:null,fire:0,fired:!1,gone:0,z:null,t:0,lastT:-1}}return w.add(a.mesh),a.fire=0,a.fired=!1,a.gone=0,a.lastT=-1,a}function T(a){w.remove(a.mesh),a.z=null,y.push(a)}function L(a,r){const i=a.u,s=.6,u=A[r.shape]??0;i.uShape.value=u;let e=1,t=1,f=0;const l=r.r||1,n=r.r2||0,c=r.w||1,d=r.l||r.r||4;u===0||u===1?e=t=2*Math.max(l,n)+s:u===2?(e=c+s,t=d+s):u===3?(e=c+s,t=d+s,f=d/2):e=t=2*l+s;let o=r.arc||Math.PI/2;o>6.3&&(o=o*Math.PI/180),i.uA.value.set(l,n,c,d),i.uArc.value=o,i.uExt.value.set(e,t),i.uOff.value=f,a.mesh.scale.set(e,1,t),a.fk=Math.min(1,7/Math.max(e,t,.01))}function k(a,r){const i=A[a.shape]??0,s=i===3||i===2?22:26,u=a.rot||0,e=Math.cos(u),t=Math.sin(u);for(let f=0;f<s;f++){let l=0,n=0;if(i===0){const o=Math.random()*6.283,m=(a.r||1)*Math.sqrt(Math.random());l=Math.cos(o)*m,n=Math.sin(o)*m}else if(i===1){const o=Math.random()*6.283,m=Math.min(a.r2||0,a.r||1),x=Math.max(a.r2||0,a.r||1),h=m+(x-m)*Math.random();l=Math.cos(o)*h,n=Math.sin(o)*h}else if(i===2)l=(Math.random()-.5)*(a.w||1),n=(Math.random()-.5)*(a.l||1);else if(i===3)l=(Math.random()-.5)*(a.w||1),n=Math.random()*(a.l||1);else{let o=a.arc||1.5;o>6.3&&(o*=Math.PI/180);const m=(Math.random()-.5)*o,x=(a.r||1)*Math.sqrt(Math.random());l=Math.sin(m)*x,n=Math.cos(m)*x}const c=a.x+l*e+n*t,d=a.z-l*t+n*e;F.emit({x:c,y:.15,z:d,vx:(Math.random()-.5)*1.5,vy:2.5+Math.random()*4,vz:(Math.random()-.5)*1.5,life:.45+Math.random()*.35,size:.35+Math.random()*.3,size1:.1,color:r,frame:f%3?b.DOT:b.SPARKLE,grav:6,drag:1.5})}}return{update(a,r,i,s){M+=i;for(const u of v.values())u.seen=!1;for(let u=0;u<a.length;u++){const e=a[u];if(e.fx==="lantern_wisp")continue;let t=v.get(e.id);t||(t=O(),t.id=e.id,v.set(e.id,t),t.u.uColor.value.copy(B(e.color||(e.team===0?"#7fd8ff":"#ff4a3a")))),t.seen=!0,t.z=e,L(t,e);let f=e.x,l=e.z;if(e.follow!=null&&s){const g=s.get(e.follow);g&&g.group&&(f=g.group.position.x,l=g.group.position.z)}const n=A[e.shape]??0,c=e.rot||0;n===3&&(f+=Math.sin(c)*(e.l||4)/2,l+=Math.cos(c)*(e.l||4)/2),t.mesh.position.set(f,.045,l),t.mesh.rotation.y=c;const d=(e.t||0)+(t.lastT===e.t?0:r*q),o=e.warn||0;t.lastT=e.t;const m=o>0?Math.min(1,Math.max(0,d/o)):1,x=e.kind==="fx";!t.fired&&(o<=0||d>=o)&&(t.fired=!0,t.fire=x?0:1,!x&&(e.team!==0||e.kind==="hit")&&k(e,t.u.uColor.value)),t.fire=Math.max(0,t.fire-i*3.2);const h=t.u;h.uProg.value=m,h.uState.value=t.fired?1:0,h.uFire.value=t.fire*(t.fk||1),h.uTime.value=M,h.uTeam.value=e.team===0?0:1;const C=e.dur||o,E=C-o;h.uAlpha.value=t.fired&&E<.35?Math.max(0,1-(d-o)/.35)*.9+t.fire*.4:1,x&&(h.uAlpha.value*=.42)}for(const[u,e]of v)e.seen||(e.fired||(e.fired=!0,e.fire=0),e.gone+=i,e.fire=Math.max(0,e.fire-i*3.2),e.u.uFire.value=e.fire*(e.fk||1),e.u.uState.value=1,e.u.uAlpha.value=Math.max(0,1-e.gone/.3)*(.5+e.fire),e.u.uTime.value=M,e.gone>.3&&(v.delete(u),T(e)))},count:()=>v.size,clear(){for(const a of v.values())T(a);v.clear()}}}export{j as createZones};
