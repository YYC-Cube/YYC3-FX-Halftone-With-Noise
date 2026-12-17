import {
  useEffect,
  useRef,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import * as THREE from "three";

// ─── Public types ─────────────────────────────────────────────────────────────
export interface HalftoneControls {
  dotSize: number;
  gridDensity: number;
  spacing: number;       // distance multiplier — only widens gaps, never scales field
  waveSpeed: number;
  waveScale: number;
  distortion: number;    // noise-size modulation depth (0 = flat, 1 = full range)
  influenceRadius: number;
  brightnessBoost: number;
  trailLength: number;
  trailDecay: number;
  contrast: number;
  glowIntensity: number;
  // Color
  colorMode: number;
  hueShift: number;
  gradientSpeed: number;
  // Custom colour override
  useCustomColor: number;
  customR: number;
  customG: number;
  customB: number;
  // Feature toggles
  enableNoise: number;      // 0 = off, 1 = on
  enableAnimation: number;  // 0 = off, 1 = on
}

export interface HalftoneCanvasMethods {
  startRecording: (duration?: number) => void;
  copyEmbedCode: () => void;
  exportPNG: (scale?: number) => void;
  exportJPEG: (quality?: number) => void;
  exportSVG: () => void;
}

export type ShapeMode = "procedural" | "svg" | "png";

export interface HalftoneCanvasProps {
  controls: HalftoneControls;
  shapeMode: ShapeMode;
  shapeDataUrl: string | null;
  onRecordingChange?: (recording: boolean) => void;
  onStatsChange?: (fps: number, dotCount: number) => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const MAX_TRAIL = 32;
const BG_COLORS = [0x04080f, 0x020a03, 0x080400, 0x080202, 0x060210, 0x020609];

// ─── Vertex Shader ────────────────────────────────────────────────────────────
// Rules:
//  • Camera is ALWAYS fixed at (−asp, +asp, 1, −1) — spacing never touches the camera
//  • Spacing only changes how many dots are generated (wider grid step = fewer dots)
//  • Noise: optional — when u_noiseEnabled < 0.5 every dot is uniform (sizeNoise = 1)
//  • Noise modulates SIZE and BRIGHTNESS only — NO positional displacement
//  • Cursor: invisible influence field (size + brightness boost, zero displacement)
const VERTEX_SHADER = `
attribute vec2 aPos;

uniform float u_time;
uniform float u_dotSize;
uniform float u_gridStep;
uniform float u_waveSpeed;
uniform float u_waveScale;
uniform float u_distortion;    // noise-size modulation depth
uniform float u_contrast;
uniform float u_influenceRadius;
uniform float u_brightnessBoost;
uniform float u_noiseEnabled;  // 1 = noise active, 0 = uniform grid
uniform vec3  u_trail[${MAX_TRAIL}];

uniform sampler2D u_maskTex;
uniform float     u_useMask;
uniform float     u_gridAspect;  // canvas aspect ratio for mask UV mapping

varying float v_brightness;
varying vec2  v_localPos;
varying vec2  v_worldPos;

// ── Simplex noise (2-D) ───────────────────────────────────────────────────────
vec3 _mod289(vec3 x)  { return x - floor(x*(1./289.))*289.; }
vec2 _mod289v(vec2 x) { return x - floor(x*(1./289.))*289.; }
vec3 _perm(vec3 x)    { return _mod289(((x*34.)+1.)*x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                     -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.,0.) : vec2(0.,1.);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1;
  i = _mod289v(i);
  vec3 p = _perm(_perm(i.y + vec3(0.,i1.y,1.)) + i.x + vec3(0.,i1.x,1.));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.);
  m = m*m; m = m*m;
  vec3 x  = 2.*fract(p*C.www) - 1.;
  vec3 h  = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314*(a0*a0 + h*h);
  vec3 g;
  g.x  = a0.x*x0.x  + h.x*x0.y;
  g.yz = a0.yz*x12.xz + h.yz*x12.yw;
  return 130.*dot(m,g);
}

void main() {
  vec2 base = aPos;

  // ── Shape mask: discard dots outside the shape ────────────────────────────
  float maskVal = 1.0;
  if (u_useMask > 0.5) {
    // base.x ∈ [−asp, +asp], base.y ∈ [−1, +1]  →  UV ∈ [0, 1]²
    vec2 maskUV = vec2(
      (base.x / max(u_gridAspect, 0.001)) * 0.5 + 0.5,
      base.y * 0.5 + 0.5
    );
    maskUV    = clamp(maskUV, 0.001, 0.999);
    maskVal   = texture2D(u_maskTex, maskUV).r;
    if (maskVal < 0.04) {
      // Send off-screen — no fragment cost
      gl_Position  = vec4(0., 0., 10., 1.);
      v_brightness = 0.;
      v_localPos   = vec2(0.);
      v_worldPos   = vec2(0.);
      return;
    }
  }

  // ── Noise (optional) — modulates SIZE and BRIGHTNESS only ────────────────
  float sizeNoise  = 1.0;
  float brightness = 1.0;

  if (u_noiseEnabled > 0.5) {
    float t  = u_time * u_waveSpeed;
    vec2  nc = base * u_waveScale;
    float n3 = snoise(nc * 0.85 + vec2(t * 0.62 + 1.7, t * 0.44 + 8.3));
    // Distortion controls how much noise varies the size (0 = flat, 1 = full)
    float noiseAmt = clamp(0.5 + 0.5 * n3, 0.0, 1.0);
    sizeNoise  = mix(1.0, noiseAmt, u_distortion);
    sizeNoise  = max(sizeNoise, 0.05);
    brightness = pow(sizeNoise, u_contrast);
  }

  // Mask drives density gradient: brighter mask area → larger/brighter dots
  float maskSizeScale  = u_useMask > 0.5 ? mix(0.25, 1.0, maskVal) : 1.0;
  float maskBrightness = u_useMask > 0.5 ? mix(0.35, 1.0, maskVal) : 1.0;
  float baseSize       = u_dotSize * u_gridStep * sizeNoise * maskSizeScale;
  brightness          *= maskBrightness;

  // ── Cursor: invisible influence field ────────────────────────────────────
  // No positional displacement — cursor only boosts size and brightness.
  float sizeBoost   = 0.0;
  float brightBoost = 0.0;
  for (int i = 0; i < ${MAX_TRAIL}; i++) {
    vec2  diff      = base - u_trail[i].xy;
    float dist      = length(diff);
    float norm      = dist / max(u_influenceRadius, 0.001);
    float influence = pow(smoothstep(1.0, 0.0, norm) * u_trail[i].z, 2.0);
    sizeBoost   += influence * u_dotSize * u_gridStep * u_brightnessBoost * 1.6;
    brightBoost += influence * u_brightnessBoost;
  }

  float finalSize = baseSize + sizeBoost;
  v_brightness = clamp(brightness + brightBoost, 0.0, 2.2);
  v_localPos   = position.xy;
  v_worldPos   = base;  // no positional displacement ever

  // Dots sit exactly at their grid position — no noise displacement
  vec2 worldPos = position.xy * finalSize + base;
  gl_Position   = projectionMatrix * modelViewMatrix * vec4(worldPos, 0.0, 1.0);
}
`;

// ─── Fragment Shader ──────────────────────────────────────────────────────────
const FRAGMENT_SHADER = `
uniform float u_glowIntensity;
uniform float u_colorMode;
uniform float u_hueShift;
uniform float u_gradSpeed;
uniform float u_time;
uniform float u_useCustomColor;
uniform vec3  u_customColor;

varying float v_brightness;
varying vec2  v_localPos;
varying vec2  v_worldPos;

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1., 2./3., 1./3., 3.);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6. - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0., 1.), c.y);
}

vec3 hueRotate(vec3 col, float hue) {
  if (abs(hue) < 0.0014) return col;
  float ang = hue * 6.28318530718;
  float s = sin(ang); float c = cos(ang); float k = 0.57735026919;
  float a = (1. - c) / 3.;
  mat3 rot = mat3(a+c, a+k*s, a-k*s, a-k*s, a+c, a+k*s, a+k*s, a-k*s, a+c);
  return clamp(rot * col, 0., 1.);
}

void main() {
  float dist   = length(v_localPos);
  float circle = 1. - smoothstep(0.38, 0.5, dist);
  float glow   = exp(-dist * 7.) * u_glowIntensity * 0.35 * v_brightness;
  float b      = v_brightness;

  vec3 dimCol; vec3 midCol; vec3 hotCol; vec3 glwCol;

  if (u_colorMode < 0.5) {
    dimCol=vec3(0.28,0.52,0.88); midCol=vec3(0.50,0.78,1.00);
    hotCol=vec3(0.62,0.90,1.00); glwCol=vec3(0.28,0.52,1.00);
  } else if (u_colorMode < 1.5) {
    dimCol=vec3(0.04,0.28,0.04); midCol=vec3(0.10,0.88,0.18);
    hotCol=vec3(0.52,1.00,0.42); glwCol=vec3(0.06,0.68,0.10);
  } else if (u_colorMode < 2.5) {
    dimCol=vec3(0.34,0.13,0.00); midCol=vec3(0.92,0.52,0.02);
    hotCol=vec3(1.00,0.78,0.14); glwCol=vec3(0.88,0.36,0.00);
  } else if (u_colorMode < 3.5) {
    dimCol=vec3(0.32,0.02,0.02); midCol=vec3(1.00,0.20,0.04);
    hotCol=vec3(1.00,0.55,0.08); glwCol=vec3(0.85,0.08,0.00);
  } else if (u_colorMode < 4.5) {
    dimCol=vec3(0.14,0.00,0.32); midCol=vec3(0.70,0.10,1.00);
    hotCol=vec3(0.90,0.32,1.00); glwCol=vec3(0.50,0.00,1.00);
  } else {
    float hue = fract(v_worldPos.x*0.18 + v_worldPos.y*0.12
                      + u_time * u_gradSpeed * 0.06 + u_hueShift/360.);
    dimCol = hsv2rgb(vec3(hue,           0.90,0.28));
    midCol = hsv2rgb(vec3(fract(hue+.08),1.00,0.95));
    hotCol = hsv2rgb(vec3(fract(hue+.18),0.80,1.00));
    glwCol = hsv2rgb(vec3(fract(hue+.04),0.85,0.75));
  }

  if (u_colorMode < 4.5 && abs(u_hueShift) > 0.5) {
    float sh = u_hueShift / 360.;
    dimCol = hueRotate(dimCol, sh); midCol = hueRotate(midCol, sh);
    hotCol = hueRotate(hotCol, sh); glwCol = hueRotate(glwCol, sh);
  }
  if (u_useCustomColor > 0.5) {
    dimCol = u_customColor * 0.22; midCol = u_customColor;
    hotCol = u_customColor;        glwCol = u_customColor * 0.55;
  }

  vec3 baseColor = mix(dimCol, midCol, clamp(b, 0., 1.));
  baseColor      = mix(baseColor, hotCol, clamp((b - 1.) * 0.5, 0., 1.));
  vec3  color    = baseColor * circle * b + glwCol * glow;
  float alpha    = circle * min(b * 1.3, 1.) + glow;
  if (alpha < 0.004) discard;
  gl_FragColor   = vec4(color, alpha);
}
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
type TrailPoint = { x: number; y: number; time: number };

/**
 * Rasterise an SVG or PNG into a DataTexture whose dimensions match the canvas
 * aspect ratio (W = round(H * canvasAspect)) so UV mapping is exact.
 * SVG/PNG are drawn centered with aspect-ratio preserved using the smaller of
 * the two scale factors: min(texW / naturalW, texH / naturalH).
 */
function buildMaskTexture(
  dataUrl: string,
  mode: "svg" | "png",
  canvasAspect: number,
  TEX_H = 512
): Promise<THREE.DataTexture> {
  const TEX_W = Math.max(1, Math.round(TEX_H * canvasAspect));

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width  = TEX_W;
      canvas.height = TEX_H;
      const ctx = canvas.getContext("2d")!;

      // --- compute centered, aspect-preserving draw rect ----------------
      const nw = img.naturalWidth  || TEX_W;
      const nh = img.naturalHeight || TEX_H;
      const scale   = Math.min(TEX_W / nw, TEX_H / nh);
      const drawW   = nw * scale;
      const drawH   = nh * scale;
      const offsetX = (TEX_W - drawW) / 2;
      const offsetY = (TEX_H - drawH) / 2;

      if (mode === "svg") {
        ctx.clearRect(0, 0, TEX_W, TEX_H);          // transparent bg → use alpha
      } else {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, TEX_W, TEX_H);           // black bg → use luminance
      }
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      const id   = ctx.getImageData(0, 0, TEX_W, TEX_H);
      // Flip vertically: GL UV origin is bottom-left, canvas is top-left
      const data = new Uint8Array(TEX_W * TEX_H);
      for (let y = 0; y < TEX_H; y++) {
        for (let x = 0; x < TEX_W; x++) {
          const src = y * TEX_W + x;
          const dst = (TEX_H - 1 - y) * TEX_W + x;
          const r = id.data[src * 4];
          const g = id.data[src * 4 + 1];
          const b = id.data[src * 4 + 2];
          const a = id.data[src * 4 + 3];
          data[dst] = mode === "svg"
            ? a
            : (a > 32 ? Math.round(0.299 * r + 0.587 * g + 0.114 * b) : 0);
        }
      }

      const tex = new THREE.DataTexture(data, TEX_W, TEX_H, THREE.RedFormat);
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      resolve(tex);
    };
    img.onerror = reject;
    img.crossOrigin = "anonymous";
    img.src = dataUrl;
  });
}

// ─── Component ────────────────────────────────────────────────────────────────
export const HalftoneCanvas = forwardRef<
  HalftoneCanvasMethods,
  HalftoneCanvasProps
>(function HalftoneCanvas(
  { controls, shapeMode, shapeDataUrl, onRecordingChange, onStatsChange },
  ref
) {
  const containerRef    = useRef<HTMLDivElement>(null);
  const controlsRef     = useRef(controls);
  const trailRef        = useRef<TrailPoint[]>([]);
  const prevDensityRef  = useRef(controls.gridDensity);
  const prevSpacingRef  = useRef(controls.spacing);
  const prevColorMode   = useRef(controls.colorMode);
  const maskTexRef      = useRef<THREE.DataTexture | null>(null);
  const shapeModeRef    = useRef<ShapeMode>(shapeMode);
  shapeModeRef.current  = shapeMode;

  const threeRef = useRef<{
    renderer:     THREE.WebGLRenderer;
    scene:        THREE.Scene;
    camera:       THREE.OrthographicCamera;
    material:     THREE.ShaderMaterial;
    mesh:         THREE.Mesh | null;
    animId:       number;
    aspect:       number;
    gridStep:     number;
    recreateMesh: (density: number, spacing: number, useHex?: boolean) => void;
  } | null>(null);

  // Keep controlsRef current every render
  useEffect(() => { controlsRef.current = controls; });

  // ── Main Three.js setup (runs once on mount) ──────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let mounted      = true;
    let retryRaf: number | null = null;
    let cleanupThree: (() => void) | null = null;

    const init = () => {
      const width  = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) {
        if (mounted) retryRaf = requestAnimationFrame(init);
        return;
      }
      if (!mounted) return;

      const aspect = width / height;

      // ── Renderer ──────────────────────────────────────────────────────────
      const renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,  // required for screenshot/export
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(BG_COLORS[Math.round(controls.colorMode)] ?? 0x04080f, 1);
      container.appendChild(renderer.domElement);

      // ── Camera — FIXED to canvas extents, spacing never changes this ──────
      // left=−asp, right=+asp, top=1, bottom=−1  always
      const camera = new THREE.OrthographicCamera(-aspect, aspect, 1, -1, 0.1, 10);
      camera.position.z = 5;
      const scene = new THREE.Scene();

      const trailVecs = Array.from({ length: MAX_TRAIL }, () => new THREE.Vector3(0, 0, 0));

      // Blank 1×1 placeholder mask
      const blankTex = new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat);
      blankTex.needsUpdate = true;

      const initialGridStep = computeGridStep(controls.gridDensity, controls.spacing);

      const material = new THREE.ShaderMaterial({
        vertexShader:   VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent:    true,
        blending:       THREE.AdditiveBlending,
        depthWrite:     false,
        depthTest:      false,
        uniforms: {
          u_time:            { value: 0 },
          u_dotSize:         { value: controls.dotSize },
          u_gridStep:        { value: initialGridStep },
          u_waveSpeed:       { value: controls.waveSpeed },
          u_waveScale:       { value: controls.waveScale },
          u_distortion:      { value: controls.distortion },
          u_contrast:        { value: controls.contrast },
          u_influenceRadius: { value: controls.influenceRadius },
          u_brightnessBoost: { value: controls.brightnessBoost },
          u_glowIntensity:   { value: controls.glowIntensity },
          u_noiseEnabled:    { value: controls.enableNoise > 0.5 ? 1.0 : 0.0 },
          u_trail:           { value: trailVecs },
          u_colorMode:       { value: controls.colorMode },
          u_hueShift:        { value: controls.hueShift },
          u_gradSpeed:       { value: controls.gradientSpeed },
          u_useCustomColor:  { value: controls.useCustomColor ?? 0 },
          u_customColor:     { value: new THREE.Vector3(
            controls.customR ?? 0, controls.customG ?? 0.67, controls.customB ?? 1
          )},
          u_maskTex:         { value: blankTex },
          u_useMask:         { value: 0.0 },
          u_gridAspect:      { value: aspect },
        },
      });

      let currentMesh: THREE.Mesh | null = null;

      // ── Grid builder ──────────────────────────────────────────────────────
      // spacing controls the STEP BETWEEN DOTS only — camera is untouched.
      // More spacing → fewer dots, same field size.
      function recreateMesh(density: number, spacing: number, useHex = false) {
        if (currentMesh) {
          scene.remove(currentMesh);
          currentMesh.geometry.dispose();
          currentMesh = null;
        }

        const asp = threeRef.current?.aspect ?? aspect;

        // rows / cols derived from density divided by spacing
        const rows = Math.max(Math.round(density / spacing), 2);
        const cols = Math.max(Math.round(density * asp / spacing), 2);
        const count = rows * cols;

        // Recompute step to fill exactly −1..+1 and −asp..+asp
        const stepY    = 2.0         / Math.max(rows - 1, 1);
        const stepX    = 2.0 * asp   / Math.max(cols - 1, 1);
        const gridStep = stepY;  // reference size for dot scaling

        if (threeRef.current) threeRef.current.gridStep = gridStep;
        material.uniforms.u_gridStep.value   = gridStep;
        material.uniforms.u_gridAspect.value = asp;

        const localPlane    = new THREE.PlaneGeometry(1, 1);
        const instancedGeom = new THREE.InstancedBufferGeometry();
        instancedGeom.index = localPlane.index;
        instancedGeom.setAttribute("position", localPlane.attributes.position);
        instancedGeom.setAttribute("uv",       localPlane.attributes.uv);
        instancedGeom.instanceCount = count;

        const posData = new Float32Array(count * 2);
        for (let r = 0; r < rows; r++) {
          // Hex grid: stagger every other row by half a column step
          const hexOffset = (useHex && r % 2 === 1) ? stepX * 0.5 : 0.0;
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            posData[idx * 2]     = -asp + c * stepX + hexOffset;
            posData[idx * 2 + 1] = -1.0 + r * stepY;
          }
        }
        instancedGeom.setAttribute("aPos", new THREE.InstancedBufferAttribute(posData, 2));

        const mesh = new THREE.Mesh(instancedGeom, material);
        scene.add(mesh);
        currentMesh = mesh;
        if (threeRef.current) threeRef.current.mesh = mesh;
        localPlane.dispose();
      }

      threeRef.current = {
        renderer, scene, camera, material,
        mesh: null, animId: 0, aspect,
        gridStep: initialGridStep,
        recreateMesh,
      };

      recreateMesh(controls.gridDensity, controls.spacing, shapeModeRef.current === "svg");

      // ── Animation loop ────────────────────────────────────────────────────
      let lastTime   = performance.now();
      let frozenTime = 0;  // accumulates elapsed seconds only while animation is on
      const fpsHistory: number[] = [];
      let frameCount = 0;

      function animate() {
        const id  = requestAnimationFrame(animate);
        if (threeRef.current) threeRef.current.animId = id;

        const now   = performance.now();
        const delta = (now - lastTime) / 1000;
        lastTime = now;

        frameCount++;
        fpsHistory.push(1 / Math.max(delta, 0.001));
        if (fpsHistory.length > 30) fpsHistory.shift();
        if (frameCount % 20 === 0 && onStatsChange) {
          const avgFps = fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length;
          const asp2   = threeRef.current?.aspect ?? aspect;
          const ctrls2 = controlsRef.current;
          onStatsChange(
            Math.round(avgFps),
            Math.round(ctrls2.gridDensity / ctrls2.spacing) *
            Math.round(ctrls2.gridDensity * asp2 / ctrls2.spacing)
          );
        }

        const ctrls = controlsRef.current;

        // Advance frozen time only when animation is enabled
        if (ctrls.enableAnimation > 0.5) frozenTime += delta;

        const uni = material.uniforms;
        uni.u_time.value            = frozenTime;
        uni.u_dotSize.value         = ctrls.dotSize;
        uni.u_waveSpeed.value       = ctrls.waveSpeed;
        uni.u_waveScale.value       = ctrls.waveScale;
        uni.u_distortion.value      = ctrls.distortion;
        uni.u_contrast.value        = ctrls.contrast;
        uni.u_influenceRadius.value = ctrls.influenceRadius;
        uni.u_brightnessBoost.value = ctrls.brightnessBoost;
        uni.u_glowIntensity.value   = ctrls.glowIntensity;
        uni.u_noiseEnabled.value    = ctrls.enableNoise > 0.5 ? 1.0 : 0.0;
        uni.u_colorMode.value       = ctrls.colorMode;
        uni.u_hueShift.value        = ctrls.hueShift;
        uni.u_gradSpeed.value       = ctrls.gradientSpeed;
        uni.u_useCustomColor.value  = ctrls.useCustomColor ?? 0;
        (uni.u_customColor.value as THREE.Vector3).set(
          ctrls.customR ?? 0, ctrls.customG ?? 0.67, ctrls.customB ?? 1
        );

        const cm = Math.round(ctrls.colorMode);
        if (cm !== prevColorMode.current) {
          renderer.setClearColor(BG_COLORS[cm] ?? 0x04080f, 1);
          prevColorMode.current = cm;
        }

        // Camera stays fixed — never driven by spacing
        const asp2 = threeRef.current?.aspect ?? aspect;
        camera.left   = -asp2;
        camera.right  =  asp2;
        camera.top    =  1;
        camera.bottom = -1;
        camera.updateProjectionMatrix();

        // ── Trail ──────────────────────────────────────────────────────────
        const nowSec   = now / 1000;
        const trail    = trailRef.current;
        const trailLen = Math.min(Math.round(ctrls.trailLength), MAX_TRAIL);
        for (let i = 0; i < MAX_TRAIL; i++) trailVecs[i].set(0, 0, 0);
        let written = 0;
        for (let i = 0; i < trail.length && written < trailLen; i++) {
          const pt    = trail[i];
          const decay = Math.exp(-(nowSec - pt.time) * ctrls.trailDecay);
          if (decay > 0.005) { trailVecs[written].set(pt.x, pt.y, decay); written++; }
        }
        while (trail.length > trailLen * 3) trail.pop();

        renderer.render(scene, camera);
      }

      animate();

      // ── Resize ────────────────────────────────────────────────────────────
      const resizeObserver = new ResizeObserver(() => {
        if (!container || !threeRef.current) return;
        const w   = container.clientWidth;
        const h   = container.clientHeight;
        const asp = w / h;
        threeRef.current.aspect = asp;
        // Camera stays fixed — no spacing involved
        camera.left  = -asp; camera.right = asp;
        camera.top   =  1;   camera.bottom = -1;
        camera.updateProjectionMatrix();
        material.uniforms.u_gridAspect.value = asp;
        renderer.setSize(w, h);
      });
      resizeObserver.observe(container);

      cleanupThree = () => {
        resizeObserver.disconnect();
        if (threeRef.current) cancelAnimationFrame(threeRef.current.animId);
        renderer.dispose();
        material.dispose();
        blankTex.dispose();
        if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
        threeRef.current = null;
      };
    }; // end init()

    init();

    return () => {
      mounted = false;
      if (retryRaf !== null) cancelAnimationFrame(retryRaf);
      cleanupThree?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Recreate mesh when density OR spacing changes ─────────────────────────
  useEffect(() => {
    if (!threeRef.current) return;
    const densityChanged = controls.gridDensity !== prevDensityRef.current;
    const spacingChanged = controls.spacing     !== prevSpacingRef.current;
    if (densityChanged || spacingChanged) {
      threeRef.current.recreateMesh(
        controls.gridDensity,
        controls.spacing,
        shapeModeRef.current === "svg"
      );
      prevDensityRef.current = controls.gridDensity;
      prevSpacingRef.current = controls.spacing;
    }
  }, [controls.gridDensity, controls.spacing]);

  // ── Shape mask: build texture when source changes ─────────────────────────
  useEffect(() => {
    const three = threeRef.current;

    if (shapeMode === "procedural" || !shapeDataUrl) {
      if (maskTexRef.current) { maskTexRef.current.dispose(); maskTexRef.current = null; }
      if (three) {
        three.material.uniforms.u_useMask.value = 0.0;
        three.recreateMesh(controlsRef.current.gridDensity, controlsRef.current.spacing, false);
      }
      return;
    }

    const canvasAspect = threeRef.current?.aspect ?? 1.78;

    buildMaskTexture(shapeDataUrl, shapeMode, canvasAspect)
      .then((tex) => {
        if (!threeRef.current) { tex.dispose(); return; }
        if (maskTexRef.current) maskTexRef.current.dispose();
        maskTexRef.current = tex;

        const uni = threeRef.current.material.uniforms;
        uni.u_maskTex.value    = tex;
        uni.u_useMask.value    = 1.0;
        uni.u_gridAspect.value = threeRef.current.aspect;

        threeRef.current.recreateMesh(
          controlsRef.current.gridDensity,
          controlsRef.current.spacing,
          shapeMode === "svg"
        );
      })
      .catch((err) => console.warn("Mask texture error:", err));
  }, [shapeMode, shapeDataUrl]);

  // ── Mouse → trail ─────────────────────────────────────────────────────────
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!threeRef.current) return;
    const { camera } = threeRef.current;
    const rect  = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const ndcX  = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY  = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    // Camera is always (−asp..+asp, −1..+1) — map NDC to world directly
    const worldX = ndcX * Math.abs(camera.right);
    const worldY = ndcY;

    const now   = performance.now() / 1000;
    const trail = trailRef.current;
    if (trail.length > 0) {
      const dx = worldX - trail[0].x, dy = worldY - trail[0].y;
      if (dx * dx + dy * dy < 0.005 * 0.005) return;
    }
    trail.unshift({ x: worldX, y: worldY, time: now });
  }, []);

  // ── Imperative API ─────────────────────────────────────────────────────────
  useImperativeHandle(ref, () => ({
    startRecording(duration = 5000) {
      const canvas = threeRef.current?.renderer.domElement;
      if (!canvas) return;
      try {
        const stream   = canvas.captureStream(30);
        const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
          ? "video/webm;codecs=vp9" : "video/webm";
        const recorder = new MediaRecorder(stream, { mimeType });
        const chunks: Blob[] = [];
        recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          const url  = URL.createObjectURL(blob);
          const a    = document.createElement("a");
          a.href = url; a.download = "halftone-motion.webm"; a.click();
          URL.revokeObjectURL(url);
          onRecordingChange?.(false);
        };
        recorder.start(100);
        onRecordingChange?.(true);
        setTimeout(() => { if (recorder.state !== "inactive") recorder.stop(); }, duration);
      } catch {
        onRecordingChange?.(false);
        alert("Recording is not supported in this browser.");
      }
    },
    copyEmbedCode() {
      const code = `<iframe src="https://halftone-motion-generator.example.com/embed" width="800" height="600" style="border:none;" allow="fullscreen" title="Halftone Motion Generator"></iframe>`;
      navigator.clipboard.writeText(code).catch(() => {});
    },

    exportPNG(scale = 1) {
      const src = threeRef.current?.renderer.domElement;
      if (!src) return;
      const w = Math.round(src.width  * scale);
      const h = Math.round(src.height * scale);
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      c.getContext("2d")!.drawImage(src, 0, 0, w, h);
      const a = document.createElement("a");
      a.href     = c.toDataURL("image/png");
      a.download = scale === 1 ? "halftone-1x.png"
                 : scale === 2 ? "halftone-2x.png"
                 : `halftone-${scale}x.png`;
      a.click();
    },

    exportJPEG(quality = 0.92) {
      const src = threeRef.current?.renderer.domElement;
      if (!src) return;
      const c = document.createElement("canvas");
      c.width = src.width; c.height = src.height;
      const ctx = c.getContext("2d")!;
      // Fill black background (JPEG has no transparency)
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(src, 0, 0);
      const a = document.createElement("a");
      a.href     = c.toDataURL("image/jpeg", quality);
      a.download = "halftone.jpg";
      a.click();
    },

    exportSVG() {
      const src = threeRef.current?.renderer.domElement;
      if (!src) return;
      const w = src.width, h = src.height;
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      c.getContext("2d")!.drawImage(src, 0, 0);
      const pngData = c.toDataURL("image/png");
      const svgStr = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n  <rect width="${w}" height="${h}" fill="#000"/>\n  <image xlink:href="${pngData}" x="0" y="0" width="${w}" height="${h}"/>\n</svg>`;
      const blob = new Blob([svgStr], { type: "image/svg+xml" });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = "halftone.svg"; a.click();
      URL.revokeObjectURL(url);
    },
  }));

  return (
    <div
      ref={containerRef}
      style={{ position: "absolute", inset: 0, cursor: "crosshair" }}
      onMouseMove={handleMouseMove}
    />
  );
});

// ── Pure helper: grid step from density + spacing ─────────────────────────────
function computeGridStep(density: number, spacing: number): number {
  const rows = Math.max(Math.round(density / Math.max(spacing, 0.01)), 2);
  return 2.0 / (rows - 1);
}