import type { PlanetId } from "@/types/content";

/**
 * 惑星ごとの固有シェーダー。テクスチャを一切使わない手続き的生成にすることで、
 * 要件 §11.1（初期ロードの3Dアセット合計10MB未満）を大きく下回る構成にしている。
 */

export const planetVertexShader = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vPos = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const noiseChunk = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0.0, 0.0, 0.0)), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
      mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.1, 1.0)), f.x), f.y),
      f.z);
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }
`;

const lightChunk = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uGlow;
  uniform float uTime;
  uniform float uActive;
  uniform float uHighlight;
  uniform float uObserve;
  /** 惑星に触れた瞬間だけ 1 になり、ゆっくり 0 へ戻る */
  uniform float uPulse;

  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  const vec3 LIGHT_DIR = normalize(vec3(0.72, 0.5, 0.62));

  float lambert(vec3 n) {
    return max(dot(n, LIGHT_DIR), 0.0);
  }

  /*
   * 明暗を3段に量子化したトゥーンシェーディング。
   * 写実的なグラデーションではなく絵本のような塗り分けにすることで、
   * 惑星が「イラスト」として読めるようになる。
   */
  float toon(vec3 n) {
    float d = lambert(n);
    float band =
        smoothstep(0.02, 0.08, d) * 0.30
      + smoothstep(0.30, 0.36, d) * 0.30
      + smoothstep(0.66, 0.72, d) * 0.40;
    // 影側も色が残るように、下限を持ち上げている
    return 0.30 + band * 0.86;
  }

  float fresnel(vec3 n, vec3 v, float power) {
    return pow(1.0 - clamp(dot(normalize(n), normalize(v)), 0.0, 1.0), power);
  }
`;

const header = `${lightChunk}\n${noiseChunk}`;

/** ORIGIN — 青と緑の地球型惑星。夜側に佐賀を示す小さな光 */
const originFragment = /* glsl */ `
  ${header}

  void main() {
    vec3 p = normalize(vPos);
    float continents = fbm(p * 2.4 + vec3(11.0, 3.0, 7.0));
    float land = smoothstep(0.52, 0.60, continents);
    float shore = smoothstep(0.48, 0.54, continents) - land;

    vec3 ocean = mix(vec3(0.05, 0.32, 0.72), vec3(0.10, 0.52, 0.92), fbm(p * 5.0) * 0.6 + 0.4);
    vec3 landColor = mix(vec3(0.16, 0.62, 0.36), uColor, fbm(p * 6.0 + 4.0));
    vec3 base = mix(ocean, landColor, land);
    base += shore * vec3(0.24, 0.62, 0.55);

    float day = toon(vNormal);
    float night = smoothstep(0.30, 0.14, day);

    // 佐賀を示す小さな灯り（夜側でのみ見える）
    vec3 sagaDir = normalize(vec3(0.42, 0.34, 0.84));
    float saga = smoothstep(0.13, 0.0, distance(p, sagaDir));
    vec3 sagaGlow = saga * night * vec3(1.0, 0.78, 0.42) * (1.6 + 0.5 * sin(uTime * 1.4));

    float clouds = smoothstep(0.55, 0.78, fbm(p * 3.1 + vec3(uTime * 0.012, 0.0, 0.0)));
    base = mix(base, vec3(0.96, 0.99, 1.0), clouds * 0.45);

    vec3 color = base * day;
    color += sagaGlow;

    // 触れると、夜側の街の灯りが一斉に点く
    float cities = smoothstep(0.55, 0.85, fbm(p * 9.0 + 21.0));
    color += vec3(1.0, 0.82, 0.5) * cities * night * uPulse * 2.2;

    color += uGlow * fresnel(vNormal, vViewDir, 3.0) * (0.45 + 0.5 * uHighlight + 0.3 * uActive + uPulse);

    gl_FragColor = vec4(color, 1.0);
  }
`;

/** MEDICINE — 赤い脈動。表面に血流・神経回路を抽象化した発光ライン */
const medicineFragment = /* glsl */ `
  ${header}

  void main() {
    vec3 p = normalize(vPos);
    float n = fbm(p * 3.2 + vec3(2.0, 5.0, 1.0));
    // ridge を作って血管網のように見せる
    float veins = 1.0 - abs(n - 0.5) * 4.0;
    veins = clamp(veins, 0.0, 1.0);
    veins = pow(veins, 6.0);

    float pulse = 0.55 + 0.45 * sin(uTime * 1.7 - n * 9.0);
    float day = toon(vNormal);

    vec3 base = mix(vec3(0.42, 0.08, 0.18), vec3(0.86, 0.28, 0.38), fbm(p * 2.0));
    vec3 color = base * day;
    color += uColor * veins * pulse * (1.1 + 0.6 * uActive + 2.4 * uPulse);

    // 触れると、脈が上から下へ一本走る
    float sweep = smoothstep(0.16, 0.0, abs(p.y - (1.0 - uPulse * 2.0)));
    color += vec3(1.0, 0.72, 0.78) * sweep * uPulse * 1.6;

    color += uGlow * fresnel(vNormal, vViewDir, 2.6) * (0.5 + 0.5 * uHighlight + 0.35 * uActive + uPulse);

    gl_FragColor = vec4(color, 1.0);
  }
`;

/** FRACTURE — 多孔質の骨。表面に亀裂があり、内部で骨代謝の光が動く */
const fractureFragment = /* glsl */ `
  ${header}

  void main() {
    vec3 p = normalize(vPos);
    float pores = fbm(p * 9.0);
    float trabecular = smoothstep(0.42, 0.62, fbm(p * 5.2 + 3.0));

    vec3 bone = mix(vec3(0.88, 0.84, 0.74), uColor, trabecular);
    bone *= mix(0.80, 1.05, smoothstep(0.35, 0.65, pores));

    // 亀裂: ノイズで歪ませた帯
    float warp = fbm(p * 2.2 + 9.0) * 0.55;
    float crackLine = abs(p.y * 0.9 + warp - 0.34);
    float crack = smoothstep(0.055, 0.0, crackLine);
    float crackDeep = smoothstep(0.022, 0.0, crackLine);

    float day = toon(vNormal);
    vec3 color = bone * day;

    // 亀裂の内部で骨吸収・骨形成を示す光が往復する
    float flow = 0.5 + 0.5 * sin(uTime * 1.1 + p.x * 6.0 + p.z * 4.0);
    vec3 remodel = mix(vec3(1.0, 0.45, 0.24), vec3(0.42, 0.82, 1.0), flow);
    // 触れているあいだは亀裂が埋まり、骨をつくる光が強くなる
    float healed = crack * (1.0 - uPulse * 0.92);
    color = mix(color, vec3(0.06, 0.05, 0.05), healed * 0.85);
    color += remodel * crackDeep * (0.85 + 0.9 * uActive);
    color += vec3(0.55, 0.95, 1.0) * crack * uPulse * 1.5;

    color += uGlow * fresnel(vNormal, vViewDir, 3.2) * (0.35 + 0.45 * uHighlight + 0.3 * uActive + uPulse);

    gl_FragColor = vec4(color, 1.0);
  }
`;

/** QUANTUM — 半透明の結晶。ダイヤモンド格子とNV中心 */
const quantumFragment = /* glsl */ `
  ${header}

  float lattice(vec3 p, float scale) {
    vec3 g = abs(fract(p * scale) - 0.5);
    float line = min(min(g.x, g.y), g.z);
    return smoothstep(0.06, 0.0, line);
  }

  void main() {
    vec3 p = normalize(vPos);
    float grid = lattice(vPos, 1.6) * 0.7 + lattice(vPos, 3.4) * 0.3;

    // NV中心を表す散在した明点
    float centers = smoothstep(0.86, 1.0, fbm(p * 7.0 + vec3(0.0, uTime * 0.05, 0.0)));
    float spin = 0.5 + 0.5 * sin(uTime * 2.2 + fbm(p * 4.0) * 12.0);

    float day = toon(vNormal);
    float rim = fresnel(vNormal, vViewDir, 2.0);

    vec3 base = mix(vec3(0.03, 0.16, 0.26), vec3(0.08, 0.42, 0.56), day);
    vec3 color = base;
    color += uColor * grid * (0.55 + 0.45 * spin + 3.0 * uPulse);
    color += vec3(0.75, 1.0, 1.0) * centers * spin * (0.8 + 1.4 * uObserve + 3.0 * uPulse);
    color += uGlow * rim * (0.85 + 0.6 * uHighlight + 0.5 * uActive + 1.2 * uPulse);

    float alpha = clamp(0.42 + rim * 0.75 + grid * 0.35, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`;

/** VENTURE — 金色。層状の帯が流れる */
const ventureFragment = /* glsl */ `
  ${header}

  void main() {
    vec3 p = normalize(vPos);
    float bands = fbm(vec3(p.x * 1.2, p.y * 6.0 + uTime * 0.05, p.z * 1.2));
    float stripe = smoothstep(0.35, 0.65, bands);

    float day = toon(vNormal);
    vec3 base = mix(vec3(0.62, 0.34, 0.06), uColor, stripe);
    vec3 color = base * day;

    // 表面を横切る流れ（パイプラインの示唆）
    float flow = smoothstep(0.92, 1.0, fract(p.y * 3.0 - uTime * (0.12 + uPulse * 1.6)));
    color += uGlow * flow * (0.45 + uPulse * 1.8);
    color += uGlow * fresnel(vNormal, vViewDir, 2.8) * (0.5 + 0.5 * uHighlight + 0.35 * uActive + uPulse);

    gl_FragColor = vec4(color, 1.0);
  }
`;

/** HORIZON — 遠方の紫。まだ名前のない星系の光 */
const horizonFragment = /* glsl */ `
  ${header}

  void main() {
    vec3 p = normalize(vPos);
    float aurora = fbm(p * 2.0 + vec3(0.0, uTime * 0.04, uTime * 0.02));
    float veil = smoothstep(0.40, 0.80, aurora);

    float day = toon(vNormal);
    vec3 base = mix(vec3(0.20, 0.10, 0.42), uColor, veil);
    vec3 color = base * day;

    float shimmer = 0.5 + 0.5 * sin(uTime * 0.8 + aurora * 8.0);
    color += uGlow * veil * shimmer * (0.35 + uPulse * 2.2);

    // 触れると、信号のような輪が広がっていく
    float ring = smoothstep(0.10, 0.0, abs(length(p.xy) - (1.0 - uPulse)));
    color += vec3(0.85, 0.75, 1.0) * ring * uPulse * 1.4;

    color += uGlow * fresnel(vNormal, vViewDir, 2.2) * (0.75 + 0.6 * uHighlight + 0.45 * uActive + uPulse);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const planetFragmentShaders: Record<PlanetId, string> = {
  origin: originFragment,
  medicine: medicineFragment,
  fracture: fractureFragment,
  quantum: quantumFragment,
  venture: ventureFragment,
  horizon: horizonFragment,
};

/** 惑星の外側に重ねる大気グロー */
export const atmosphereVertexShader = planetVertexShader;

export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uGlow;
  uniform float uIntensity;

  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float rim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0), 2.4);
    float alpha = rim * uIntensity;
    gl_FragColor = vec4(uGlow, clamp(alpha, 0.0, 0.85));
  }
`;
