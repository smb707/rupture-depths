import*as r from"three";const o="rd-actor-1";function l(e){const a=e.userData.u;e.onBeforeCompile=u=>{u.uniforms.uTint=a.uTint,u.uniforms.uFlash=a.uFlash,u.uniforms.uGlow=a.uGlow,u.uniforms.uRim=a.uRim,u.vertexShader=u.vertexShader.replace("#include <common>",`#include <common>
attribute float aGlow;
varying float vGlow;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vGlow = aGlow;`),u.fragmentShader=u.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 uTint;
uniform float uFlash;
uniform float uGlow;
uniform vec3 uRim;
varying float vGlow;`).replace("#include <map_fragment>",`#ifdef USE_MAP
 vec4 sampledDiffuseColor = texture2D( map, vMapUv );
 diffuseColor *= mix( sampledDiffuseColor, vec4(1.0), step(0.5, vGlow) );
#endif`).replace("#include <color_fragment>",`#include <color_fragment>
 diffuseColor.rgb *= uTint;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
 totalEmissiveRadiance += diffuseColor.rgb * vGlow * uGlow;
 float rimF = 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) );
 totalEmissiveRadiance += uRim * ( rimF * rimF * rimF );
 totalEmissiveRadiance += vec3( uFlash, uFlash * 0.96, uFlash * 0.9 );`)},e.customProgramCacheKey=()=>o}function n(e={}){const a=new r.MeshLambertMaterial({color:16777215,map:e.map||null,vertexColors:!!e.vertexColors,flatShading:!!e.flatShading,side:e.side??r.FrontSide});return a.userData.u={uTint:{value:new r.Color(1,1,1)},uFlash:{value:0},uGlow:{value:e.glow??1.4},uRim:{value:new r.Color(.07,.07,.1)}},a.userData.opts={...e},a.userData.actor=!0,l(a),a}const i=e=>{if(e.userData.cloneFn)return e.userData.cloneFn();const a=n(e.userData.opts);return a.userData.u.uTint.value.copy(e.userData.u.uTint.value),a.userData.u.uRim.value.copy(e.userData.u.uRim.value),a.userData.u.uGlow.value=e.userData.u.uGlow.value,a};export{i as cloneActorMaterial,n as makeActorMaterial};
