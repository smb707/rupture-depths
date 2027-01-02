import*as a from"../world/a2/index.js";export*from"../world/a2/index.js";const r=`uniform float uTime; uniform vec3 uCam, uA, uB, uG, uSunC, uSunD; uniform sampler2D uR, uEnvT; uniform float uEnvK; varying float vShore; varying vec3 vW;
  vec3 env(vec3 R, float l) { return textureLod(uEnvT, vec2(atan(R.z, R.x) * 0.15915494 + 0.5, asin(clamp(R.y, -1.0, 1.0)) * 0.31830989 + 0.5), l).rgb * uEnvK; }
  void main() { vec2 p = vW.xz; float t = uTime; vec3 col, V = normalize(uCam - vW);`,c=`gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`,u={lava:`vec2 w = texture2D(uR, p * 0.045 + t * 0.004).xy - 0.5, q = p + w * 1.6;
    vec4 a = texture2D(uR, q * 0.085 + vec2(t * 0.006, t * 0.0035)), b = texture2D(uR, q.yx * 0.19 - vec2(t * 0.005, t * 0.007));
    float h = a.w * 0.62 + b.w * 0.38, seam = (1.0 - smoothstep(0.0, 0.06, abs(a.w - b.w))), open = smoothstep(0.58, 0.82, h + vShore * 0.07), pulse = 0.9 + 0.1 * sin(t * 1.3 + h * 9.0);
    col = mix(uA * 0.35, uA, smoothstep(0.25, 0.6, h)) * (0.75 + 0.5 * b.z);
    col = mix(col, uB, clamp(open * 0.9 + seam * 0.75, 0.0, 1.0) * pulse); col = mix(col, uG, smoothstep(0.7, 1.0, open) * 0.30 + seam * open * 0.35);
    col = mix(col, uB * 0.9, smoothstep(0.78, 1.0, vShore) * 0.6) * 0.82;`,bog:`vec4 a = texture2D(uR, p * 0.06 + vec2(t * 0.004, t * 0.003)), b = texture2D(uR, p.yx * 0.17 - vec2(t * 0.005, t * 0.004)), c = texture2D(uR, p * 0.42);
    vec3 n = normalize(vec3((a.x + b.x - 1.0) * 0.45, 1.0, -(a.y + b.y - 1.0) * 0.45)); float fr = 0.05 + 0.95 * pow(1.0 - max(dot(V, n), 0.0), 5.0);
    col = mix(uA, uB, 0.16 + vShore * 0.34 + (b.w - 0.4) * 0.4) + env(reflect(-V, n), 1.5) * (fr + 0.05) + uSunC * pow(max(dot(n, normalize(uSunD + V)), 0.0), 140.0) * 0.4;
float e = texture2D(uR, p * 1.3 + 0.4).w, raft = smoothstep(0.50, 0.545, a.w * 0.66 + c.w * 0.20 + vShore * 0.10 + (e - 0.5) * 0.10); col = mix(col, mix(uB, uG, 0.10) * (0.30 + 0.75 * c.w + 0.55 * (e - 0.4)), raft * 0.9);
    vec2 g = floor(p * 0.9), f = fract(p * 0.9) - 0.5; float r = fract(sin(dot(g, vec2(127.1, 311.7))) * 43758.5), k = fract(t * 0.22 + r * 7.0), d = length(f - (fract(r * vec2(17.0, 31.0)) - 0.5) * 0.6);
    col += uG * step(0.72, r) * (1.0 - smoothstep(0.0, 0.03, abs(d - k * 0.16))) * (1.0 - k) * 0.55;`,honey:`vec4 a = texture2D(uR, p * 0.05 + vec2(t * 0.003, t * 0.002)), b = texture2D(uR, p.yx * 0.12 - vec2(t * 0.003, t * 0.0035));
    vec3 n = normalize(vec3((a.x + b.x - 1.0) * 0.7, 1.0, -(a.y + b.y - 1.0) * 0.7)); float h = a.w * 0.6 + b.w * 0.4, fr = 0.05 + 0.95 * pow(1.0 - max(dot(V, n), 0.0), 5.0);
    float vein = (1.0 - smoothstep(0.0, 0.10, abs(a.w - b.w))), deep = (1.0 - smoothstep(0.45, 0.95, vShore));
    col = mix(uB * 0.62, uA, deep * 0.8) + (uB - uA) * ((h - 0.42) * 0.9 + vein * 0.30) + env(reflect(-V, n), 2.0) * (fr + 0.04);
    float s = max(dot(n, normalize(uSunD + V)), 0.0); col += uSunC * uG * (pow(s, 60.0) * 0.16 + pow(s, 300.0) * 0.9); col = max(col, vec3(0.0)); col = mix(col, uG * 0.9, smoothstep(0.90, 0.95, vShore + (h - 0.5) * 0.10) * 0.45);`,rift:`vec2 par = V.xz / max(V.y, 0.35); col = uA + uB * 0.35 * smoothstep(0.35, 0.95, texture2D(uR, p * 0.02 + t * 0.002).w);
    for (int i = 0; i < 3; i++) { float z = float(i); vec2 q = p - par * z * 5.0; float s = 0.034 + 0.016 * z; vec2 w = texture2D(uR, q * s * 2.3 + z * 0.31).xy - 0.5;
      float a = texture2D(uR, q * s + w * 0.10 + z * 0.37 + t * 0.0012).w, m = smoothstep(0.42, 0.72, texture2D(uR, q * 0.017 + z * 0.23 - t * 0.003).w), d = abs(a - 0.47), k = m * (1.0 - z * 0.28) * (0.8 + 0.2 * sin(t * 1.1 + z * 2.0 + a * 20.0));
      col += uG * k * ((1.0 - smoothstep(0.0, 0.016, d)) * 0.9 + (1.0 - smoothstep(0.0, 0.10, d)) * 0.12) + vec3(1.0, 0.7, 0.65) * k * (1.0 - smoothstep(0.0, 0.004, d)) * 0.35; }`};async function l(e){const t={...(e.look||{}).liquid||{},...a.place(e.biome.id).liquid||{}}.kind,o=await a.prepare(t==="rift"?{...e,pit:!0}:e);return u[t]&&(o.liqMat.fragmentShader=r+u[t]+c,o.liqMat.name="liquid_"+t),o}export{l as prepare};
