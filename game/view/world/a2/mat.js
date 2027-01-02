import*as t from"three";import{ripples as _}from"./tex.js";const b=a=>`
precision highp sampler2DArray;
uniform sampler2DArray uC; ${a?"uniform sampler2DArray uN;":""} uniform sampler2D uEnvT; uniform float uEnvK; uniform vec3 uSky;
float rdR = 0.9, rdM = 0.0; vec3 rdF0 = vec3(0.04); vec2 rdXY = vec2(0.0);`,w=`#include <lights_lambert_pars_fragment>
#undef RE_Direct
void RE_Direct_RD(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
  float nl = saturate(dot(geometryNormal, directLight.direction)); vec3 irr = nl * directLight.color;
  reflectedLight.directDiffuse += irr * BRDF_Lambert(material.diffuseColor) * (1.0 - 0.75 * rdM);
  vec3 h = normalize(directLight.direction + geometryViewDir); float a = max(rdR * rdR, 0.03), p = min(2.0 / (a * a), 700.0);
  reflectedLight.directDiffuse += irr * rdF0 * ((p + 8.0) * 0.0398 * pow(saturate(dot(geometryNormal, h)), p)) * (1.0 - rdR * 0.6);
}
#define RE_Direct RE_Direct_RD`,D=`#include <lights_fragment_end>
  { vec3 V = normalize(vViewPosition), R = inverseTransformDirection(reflect(-V, normal), viewMatrix);
    vec2 euv = vec2(atan(R.z, R.x) * 0.15915494 + 0.5, asin(clamp(R.y, -1.0, 1.0)) * 0.31830989 + 0.5);
    vec3 e = textureLod(uEnvT, euv, 1.0 + rdR * 4.5).rgb; float fr = pow(1.0 - saturate(dot(V, normal)), 5.0) * (1.0 - rdR);
    reflectedLight.indirectDiffuse *= 1.0 - 0.6 * rdM; reflectedLight.indirectDiffuse += e * uEnvK * (rdF0 + fr * (1.0 - rdF0)) * (1.0 - rdR * 0.55); }`;function k({T:a,world:n,layers:s,U:f,env:d,envK:g,sky:e,cut:i}){const o=!!a.n,u=new t.MeshLambertMaterial({vertexColors:!0}),m=r=>{const l=new t.Color(r);return[l.r,l.g,l.b]},v=[],x=[],y=[];for(const r of n.layers){const l=s[r.l];v.push(new t.Vector4(r.c[0]*2,r.c[1]*2,r.c[2]*2,1/(r.size||l.size))),x.push(new t.Vector4(r.metal??l.metal,r.rough??1,r.nat?1:0,r.bump??1));const c=r.e?m(r.e):[0,0,0],p=r.ek??1;y.push(new t.Vector4(c[0]*p,c[1]*p,c[2]*p,r.em==="all"?2:1))}const h={uC:{value:a.c},uN:{value:a.n},uG:{value:v},uP:{value:x},uE:{value:y},uEnvT:{value:d},uEnvK:{value:g},uSky:{value:new t.Color(e)},uSpark:{value:new t.Vector4(...n.spark?[...m(n.spark[0]),n.spark[1]]:[0,0,0,0])}};return u.onBeforeCompile=r=>{Object.assign(r.uniforms,{uHero:f.uHero,uCam:f.uCam,uTime:f.uTime},h),r.vertexShader=i+`attribute vec4 aW; attribute vec4 aL; varying float vSunk; varying vec4 vW4; varying vec3 vP; varying float vY; flat varying vec2 vL; varying vec3 vT; varying vec3 vB;
`+r.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vec3 gt, gb; float ax = aL.y; vP.z = aL.z / 255.0;
      if (ax < 0.5) { vP.xy = vec2(transformed.x, -transformed.z); gt = vec3(1.0, 0.0, 0.0); gb = vec3(0.0, 0.0, -1.0); }
      else { float s = mod(ax, 2.0) > 0.5 ? 1.0 : -1.0;
        if (ax < 2.5) { vP.xy = vec2(-transformed.z * s, transformed.y); gt = vec3(0.0, 0.0, -s); gb = vec3(0.0, 1.0, 0.0); }
        else if (ax < 4.5) { vP.xy = vec2(transformed.x * s, transformed.y); gt = vec3(s, 0.0, 0.0); gb = vec3(0.0, 1.0, 0.0); }
        else { vP.xy = vec2(-transformed.z * s, -transformed.x * s); gt = vec3(0.0, 0.0, -s); gb = vec3(-s, 0.0, 0.0); } }
      vT = normalMatrix * gt; vB = normalMatrix * gb; vW4 = aW; vL = vec2(aL.x, aL.w); vSunk = 0.0; vY = transformed.y;
      if (transformed.y > 0.5) { vec3 cp = transformed; if (aL.x < 200.0 && aW.z > 0.5) cp.xz += (aW.xy * 255.0 - 127.5) / 42.5; float f = rdCut(cp); vSunk = f; transformed.y = mix(transformed.y, 0.3 + (transformed.y - 0.5) * 0.05, f); }`);const l=(c,p)=>`{ float s = uG[${c}].w; vec2 q = vP.xy * s; float v = uP[${c}].z * smoothstep(0.42, 0.58, vP.z);
        vec4 t = vec4(0.0); vec2 nn = vec2(0.0);
        if (v < 0.99) { t += textureGrad(uC, vec3(q, float(${c})), dx * s, dy * s) * (1.0 - v); ${o?`nn += textureGrad(uN, vec3(q, float(${c})), dx * s, dy * s).xy * (1.0 - v);`:""} }
        if (v > 0.01) { vec2 q2 = vec2(-q.y, q.x) * 0.87 + 0.37; t += textureGrad(uC, vec3(q2, float(${c})), vec2(-dx.y, dx.x) * s, vec2(-dy.y, dy.x) * s) * v; ${o?`vec2 n2 = textureGrad(uN, vec3(q2, float(${c})), vec2(-dx.y, dx.x) * s, vec2(-dy.y, dy.x) * s).xy; nn += vec2(n2.y, 1.0 - n2.x) * v;`:""} }
        ${p} }`;r.fragmentShader=b(o)+`uniform vec4 uG[8]; uniform vec4 uP[8]; uniform vec4 uE[8]; uniform vec4 uSpark; uniform float uTime; varying float vSunk; varying vec4 vW4; varying vec3 vP; varying float vY; flat varying vec2 vL; varying vec3 vT; varying vec3 vB; vec3 rdE = vec3(0.0);
`+r.fragmentShader.replace("#include <lights_lambert_pars_fragment>",w).replace("#include <clipping_planes_fragment>","if (vL.y > 0.5 && vSunk > 0.02) discard;   // loose blocks on a wall that is sinking").replace("#include <color_fragment>",`
      { vec2 dx = dFdx(vP.xy), dy = dFdy(vP.xy); vec3 c = vec3(0.0), pr = vec3(0.0); vec3 nr = vec3(0.0); vec4 e = vec4(0.0); float lum = 0.5;
        if (vL.x > 200.0) {
          float sum = 0.0; e.w = 1.0;
          for (int i = 0; i < 4; i++) if (vW4[i] > 0.004) ${l("i","float l = dot(t.rgb, vec3(0.33)), h = vW4[i] >= 0.996 ? 1.0 : smoothstep(0.0, 0.4, vW4[i] - 0.28 + 0.6 * (l - 0.45)) + vW4[i] * 0.02; c += t.rgb * uG[i].rgb * h; nr += vec3(nn, t.a) * h; pr += uP[i].xyw * h; e.rgb += uE[i].rgb * h * (1.0 - smoothstep(0.12, 0.42, l)); sum += h;")}
          if (uSpark.w > 0.0) { vec2 g = floor(vP.xy * 3.0), f = fract(vP.xy * 3.0); vec3 r = fract(sin(vec3(dot(g, vec2(127.1, 311.7)), dot(g, vec2(269.5, 183.3)), dot(g, vec2(419.2, 371.9)))) * 43758.5); float on = step(1.0 - uSpark.w, r.z); e.rgb += uSpark.rgb * on * (1.0 - smoothstep(0.0, 0.16, length(f - 0.2 - r.xy * 0.6))) * (0.55 + 0.45 * sin(uTime * (1.0 + r.x * 2.0) + r.y * 6.3)) * max(sum, 1e-3); }
          float k = 1.0 / max(sum, 1e-3); c *= k; nr *= k; pr *= k; e.rgb *= k;
        } else { int i = int(vL.x + 0.5); ${l("i","c = t.rgb * uG[i].rgb; nr = vec3(nn, t.a); pr = uP[i].xyw; lum = dot(t.rgb, vec3(0.33)); e.rgb = uE[i].rgb * (uE[i].w > 1.5 ? lum * 1.6 : (1.0 - smoothstep(0.12, 0.42, lum)));")} }
        diffuseColor.rgb *= c; ${o?"rdXY = (nr.xy * 2.0 - 1.0) * 1.2 * pr.z;":""} rdR = clamp(nr.z * pr.y, 0.06, 1.0); rdM = pr.x; rdE = e.rgb; }
      #include <color_fragment>
      diffuseColor.rgb *= 1.5 - 0.7 * vSunk; rdE *= 1.0 - 0.7 * vSunk; rdR = mix(rdR, 1.0, vSunk); rdF0 = mix(vec3(0.04), diffuseColor.rgb, rdM);`).replace("#include <normal_fragment_maps>",o?"normal = normalize(vT * rdXY.x + vB * rdXY.y + normal * sqrt(max(0.05, 1.0 - dot(rdXY, rdXY))));":"").replace("#include <lights_fragment_end>",D+`
 reflectedLight.indirectDiffuse += rdE;`).replace("#include <opaque_fragment>",`outgoingLight = mix(outgoingLight, uSky, (1.0 - smoothstep(-5.0, -0.8, vY))); outgoingLight *= 1.0;
#include <opaque_fragment>`)},u.customProgramCacheKey=()=>"rd_a2_ground_"+(o?"n":"l"),u.userData.u=h,u}const C=`
      if (vLy.z > 0.5) { vec2 q = vec2(abs(vPv.x - 0.5) * 2.0, vPv.y); float sd = 1.0;
        if (vLy.z > 1.5) sd = q.x - 0.96 * pow(max(sin(3.1416 * pow(clamp(q.y, 0.0, 1.0), 0.8)), 0.0), 0.7);
        else { float t = q.y * 5.0 - q.x * 1.25, r = 0.98 - 0.42 * abs(q.y - q.x * 0.28 - 0.42), k = q.x / r; sd = max(abs(fract(t) - 0.5) - 0.47 * pow(max(sin(3.1416 * pow(clamp(k, 0.0, 1.0), 0.75)), 0.0), 0.6), k - 1.0); if (t < 0.0 || t > 4.0) sd = 1.0; sd = min(sd, q.x - 0.045); if (q.y > 0.86) sd = min(sd, q.x - 0.34 * sin(3.1416 * clamp((q.y - 0.8) / 0.2, 0.0, 1.0))); }
        if (sd > 0.0) discard; }`,L=`#include <clipping_planes_fragment>
      if (vCut > 0.02 && vWy > 0.9) { vec2 q = mod(floor(gl_FragCoord.xy), 4.0); float b = mod(q.x * 2.0 + q.y * 3.0 + q.x * q.y, 7.0) / 7.0; if (b < vCut * 0.9) discard; }`;function q({T:a,U:n,env:s,envK:f,cut:d,metals:g,atlas:e,ent:i}){const o=e?!!e.n:!!a.n,u=new t.MeshLambertMaterial({vertexColors:!0}),m={uC:{value:e?null:a.c},uN:{value:e?null:a.n},uEnvT:{value:s},uEnvK:{value:f},uSky:{value:new t.Color(0)},uMl:{value:g},uFlash:{value:0}};return e&&(m.uAc={value:e.c},m.uAn={value:e.n},m.uAo={value:e.orm}),u.onBeforeCompile=v=>{Object.assign(v.uniforms,{uHero:n.uHero,uCam:n.uCam,uTime:n.uTime},m),v.vertexShader=d+`attribute float aLy; attribute vec2 aUv; uniform float uMl[40]; ${i&&!e?"uniform vec4 uMap[32];":""} varying float vCut; varying float vWy; varying vec2 vPv; flat varying vec3 vLy;
`+v.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vec3 wp = (modelMatrix * vec4(transformed, 1.0)).xyz; vPv = aUv; float cutK = ${e||i?"0.0":"floor(aLy / 64.0)"}, ly = ${e?"0.0":i?"uMap[int(aLy) / 4][int(aLy) - (int(aLy) / 4) * 4]":"aLy - cutK * 64.0"}; vLy = vec3(ly, uMl[int(ly + 0.5)], cutK); vCut = ${i?"0.0":"rdCut(wp)"}; vWy = wp.y;`),v.fragmentShader=b(o&&!e).replace("uniform sampler2DArray uC;",e?"uniform sampler2D uAc; uniform sampler2D uAn; uniform sampler2D uAo;":"uniform sampler2DArray uC;")+`varying float vCut; varying float vWy; varying vec2 vPv; flat varying vec3 vLy;
`+v.fragmentShader.replace("#include <lights_lambert_pars_fragment>",w).replace("#include <clipping_planes_fragment>",L+(e||i?"":C)).replace("#include <color_fragment>",e?`diffuseColor.rgb *= texture2D(uAc, vPv).rgb; { vec3 o = texture2D(uAo, vPv).rgb; diffuseColor.rgb *= 0.5 + 0.5 * o.r; rdR = clamp(o.g, 0.08, 1.0); rdM = o.b; } ${o?"rdXY = texture2D(uAn, vPv).xy * 2.0 - 1.0;":""}
        #include <color_fragment>
        rdF0 = mix(vec3(0.04), diffuseColor.rgb, rdM);`:`{ vec4 t = texture(uC, vec3(vPv, vLy.x)); diffuseColor.rgb *= t.rgb * 2.0; rdR = clamp(t.a, 0.08, 1.0); } rdM = vLy.y; ${o?"rdXY = texture(uN, vec3(vPv, vLy.x)).xy * 2.0 - 1.0;":""}
        #include <color_fragment>
        rdF0 = mix(vec3(0.04), diffuseColor.rgb, rdM);`).replace("#include <normal_fragment_maps>",o?"{ vec3 p1 = dFdx(-vViewPosition), p2 = dFdy(-vViewPosition); vec2 d1 = dFdx(vPv), d2 = dFdy(vPv); vec3 q1 = cross(p2, normal), q0 = cross(normal, p1); vec3 tt = q1 * d1.x + q0 * d2.x, bb = q1 * d1.y + q0 * d2.y; float dt = max(dot(tt, tt), dot(bb, bb)); float sc = dt == 0.0 ? 0.0 : inversesqrt(dt); normal = normalize((tt * rdXY.x + bb * rdXY.y) * sc + normal * sqrt(max(0.05, 1.0 - dot(rdXY, rdXY)))); }":"").replace("#include <lights_fragment_end>",D),e&&(v.fragmentShader=v.fragmentShader.replace("precision highp sampler2DArray;",""))},u.customProgramCacheKey=()=>"rd_a2_prop_"+(e?"a":"l")+(o?"n":"")+(i?"e":""),u.userData.u=m,u}const R={water:0,ink:1,ooze:1,milk:1,abyss:2,sky:3,void:4,ice:5};function P({look:a,U:n,env:s,envK:f,sun:d,low:g}){const e=a.liquid||{kind:"water",a:"#0c3a5a",b:"#2a8ac8",glow:"#cfefff"},i=R[e.kind]??0;return new t.ShaderMaterial({defines:{KIND:i},uniforms:{uTime:n.uTime,uCam:n.uCam,uA:{value:new t.Color(e.a)},uB:{value:new t.Color(e.b)},uG:{value:new t.Color(e.glow)},uR:{value:_()},uEnvT:{value:s},uEnvK:{value:f},uSunC:{value:d.color.clone().multiplyScalar(g?0:1)},uSunD:{value:new t.Vector3(-14,30,18).normalize()}},vertexShader:"attribute float aShore; varying float vShore; varying vec3 vW; void main() { vShore = aShore; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",fragmentShader:`uniform float uTime; uniform vec3 uCam, uA, uB, uG, uSunC, uSunD; uniform sampler2D uR, uEnvT; uniform float uEnvK; varying float vShore; varying vec3 vW;
      float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      vec3 env(vec3 R, float l) { return textureLod(uEnvT, vec2(atan(R.z, R.x) * 0.15915494 + 0.5, asin(clamp(R.y, -1.0, 1.0)) * 0.31830989 + 0.5), l).rgb * uEnvK; }
      void main() {
        vec2 p = vW.xz; float t = uTime; vec3 col, V = normalize(uCam - vW);
        #if KIND == 0 || KIND == 1 || KIND == 5
          #if KIND == 0
            vec4 a = texture2D(uR, p * 0.11 + vec2(t * 0.016, t * 0.011)), b = texture2D(uR, p * 0.23 - vec2(t * 0.021, -t * 0.013)); float amp = 0.9;
          #elif KIND == 1
            vec4 a = texture2D(uR, p * 0.07 + vec2(t * 0.008, t * 0.005)), b = texture2D(uR, p.yx * 0.16 - vec2(t * 0.007, t * 0.009)); float amp = 0.8;
          #else
            vec4 a = texture2D(uR, p * 0.05), b = texture2D(uR, p.yx * 0.19); float amp = 0.25;
          #endif
          vec3 n = normalize(vec3((a.x + b.x - 1.0) * amp, 1.0, -(a.y + b.y - 1.0) * amp)); float h = a.w * 0.55 + b.w * 0.45;
          float sh = smoothstep(0.0, 1.0, vShore), fr = 0.05 + 0.95 * pow(1.0 - max(dot(V, n), 0.0), 5.0);
          col = mix(uA, uB, clamp(0.12 + sh * 0.62 + (h - 0.45) * 0.55, 0.0, 1.0));
          col += env(reflect(-V, n), KIND == 1 ? 2.0 : 1.0) * (fr + 0.05) * 0.9;
          col += uSunC * pow(max(dot(n, normalize(uSunD + V)), 0.0), KIND == 5 ? 90.0 : 160.0) * 0.55;
          #if KIND == 0
            float ca = (1.0 - smoothstep(0.0, 0.05, abs(a.w - b.w))); col += uG * ca * (0.06 + 0.16 * sh);
            float edge = vShore + (h - 0.5) * 0.35 + 0.05 * sin(t * 1.4 + p.x * 0.7 + p.y * 0.5); col = mix(col, uG, smoothstep(0.86, 1.0, edge) * 0.55 + smoothstep(0.70, 0.74, edge) * (1.0 - smoothstep(0.76, 0.80, edge)) * 0.22);
          #elif KIND == 1
            float bu = smoothstep(0.86, 0.93, b.w) ; col += uG * bu * 0.22; col = mix(col, uB, smoothstep(0.55, 1.0, vShore + (h - 0.5) * 0.3) * 0.45);
          #else
            float cr = (1.0 - smoothstep(0.0, 0.025, abs(a.w - 0.5))) + (1.0 - smoothstep(0.0, 0.02, abs(b.w - 0.42))) * 0.6; col += uG * cr * 0.28; col = mix(col, uG, smoothstep(0.62, 1.05, vShore + (h - 0.5) * 0.5) * 0.7);
          #endif
        #elif KIND == 2
          float c = texture2D(uR, p * 0.03 + vec2(0.0, t * 0.004)).w, s = texture2D(uR, vec2(p.x * 0.09, p.y * 0.02 - t * 0.05)).w;
          col = mix(uA, uB, smoothstep(0.2, 0.9, c) * 0.7) + uG * smoothstep(0.8, 0.98, s) * 0.35;
        #elif KIND == 3
          float c = texture2D(uR, p * 0.018 + vec2(t * 0.004, 0.0)).w * 0.6 + texture2D(uR, p * 0.05 - vec2(t * 0.007, t * 0.003)).w * 0.4;
          col = mix(uA, uB, smoothstep(0.25, 0.65, c)); col = mix(col, uG, smoothstep(0.52, 0.85, c) * 0.75);
        #else
          vec2 g = floor(p * 1.3); float st = step(0.9, h1(g)) * (0.6 + 0.4 * sin(t * 2.0 + h1(g + 3.1) * 20.0)), d = length(fract(p * 1.3) - 0.5), c = texture2D(uR, p * 0.02 + t * 0.002).w;
          col = mix(uA, uB, smoothstep(0.2, 0.95, c) * 0.9) + uG * st * (1.0 - smoothstep(0.0, 0.22, d));
        #endif
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}export{k as groundMaterial,P as liquidMaterial,q as propMaterial};
