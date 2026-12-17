import { useState, useRef, useCallback } from "react";
import {
  HalftoneCanvas,
  type HalftoneControls,
  type HalftoneCanvasMethods,
  type ShapeMode,
} from "./components/HalftoneCanvas";

// ─── Design tokens ────────────────────────────────────────────────────────────
const T = {
  bg:          "#0c0c0c",
  panel:       "#101010",
  border:      "#1e1e1e",
  borderHover: "#2e2e2e",
  trackBg:     "#1c1c1c",
  labelMuted:  "#3a3a3a",
  labelDim:    "#5a5a5a",
  labelMid:    "#888888",
  textPrimary: "#d4d4d4",
  textBright:  "#f0f0f0",
  btnBg:       "#161616",
  btnBorder:   "#252525",
  codeBg:      "#080808",
  font:        "Inter, system-ui, -apple-system, sans-serif",
  mono:        "'Space Mono', 'Fira Mono', monospace",
};

const PANEL_W = 256; // both panels share this width

// ─── Color presets ────────────────────────────────────────────────────────────
const COLOR_PRESETS = [
  { id: 0, label: "Ice",      gradient: "linear-gradient(135deg,#0d2b5e,#2277cc,#7bbfff)", accent: "#4da6ff" },
  { id: 1, label: "Phosphor", gradient: "linear-gradient(135deg,#051405,#1aaa22,#88ff88)", accent: "#33dd44" },
  { id: 2, label: "Amber",    gradient: "linear-gradient(135deg,#2a0e00,#dd6600,#ffcc44)", accent: "#ee8800" },
  { id: 3, label: "Infrared", gradient: "linear-gradient(135deg,#200404,#ee2200,#ff8844)", accent: "#ff4422" },
  { id: 4, label: "Neon",     gradient: "linear-gradient(135deg,#0f0020,#8811ee,#dd88ff)", accent: "#aa44ff" },
  { id: 5, label: "Plasma",   gradient: "linear-gradient(135deg,#ff0066,#00ffaa,#ffee00)", accent: "#ff44cc" },
] as const;

// ─── Defaults ─────────────────────────────────────────────────────────────────
const DEFAULTS: HalftoneControls = {
  dotSize: 0.40,
  gridDensity: 120,
  spacing: 1.0,
  waveSpeed: 0.30,
  waveScale: 1.8,
  distortion: 0.55,
  influenceRadius: 0.36,
  brightnessBoost: 1.4,
  trailLength: 20,
  trailDecay: 4.5,
  contrast: 1.5,
  glowIntensity: 1.0,
  colorMode: 0,
  hueShift: 0,
  gradientSpeed: 0.3,
  useCustomColor: 0,
  customR: 0.0,
  customG: 0.67,
  customB: 1.0,
  enableNoise: 1,
  enableAnimation: 1,
};

// ─── Code generators ─────────────────────────────────────────────────────────
function genReactCode(c: HalftoneControls, shapeMode: ShapeMode): string {
  const cm = ["ice","phosphor","amber","infrared","neon","plasma"][Math.round(c.colorMode)] ?? "ice";
  return (
`import { HalftoneCanvas } from 'halftone-motion-generator';

export default function App() {
  return (
    <HalftoneCanvas
      shapeMode="${shapeMode}"
      controls={{
        dotSize: ${c.dotSize.toFixed(2)},
        gridDensity: ${c.gridDensity},
        spacing: ${c.spacing.toFixed(2)},
        colorMode: ${c.colorMode}, // ${cm}
        hueShift: ${c.hueShift},
        waveSpeed: ${c.waveSpeed.toFixed(2)},
        waveScale: ${c.waveScale.toFixed(2)},
        distortion: ${c.distortion.toFixed(2)},
        contrast: ${c.contrast.toFixed(2)},
        glowIntensity: ${c.glowIntensity.toFixed(2)},
        influenceRadius: ${c.influenceRadius.toFixed(2)},
        brightnessBoost: ${c.brightnessBoost.toFixed(2)},
        enableNoise: ${c.enableNoise},
        enableAnimation: ${c.enableAnimation},
      }}
    />
  );
}`
  );
}

const EMBED_CODE =
`<iframe
  src="https://halftone-generator.example.com/embed"
  width="800"
  height="600"
  style="border:none;border-radius:8px;"
  allow="fullscreen"
  loading="lazy"
  title="Halftone Motion Generator">
</iframe>`;

// ─── Utilities ────────────────────────────────────────────────────────────────
function hexToRgb01(hex: string): [number, number, number] {
  return [parseInt(hex.slice(1,3),16)/255, parseInt(hex.slice(3,5),16)/255, parseInt(hex.slice(5,7),16)/255];
}
function rgb01ToHex(r: number, g: number, b: number): string {
  const h = (v: number) => Math.round(v*255).toString(16).padStart(2,"0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

// ─── Shared UI components ─────────────────────────────────────────────────────
function Divider({ label }: { label: string }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, margin:"22px 0 14px" }}>
      <span style={{ fontFamily:T.font, fontSize:9, color:T.labelMuted, letterSpacing:"0.18em", textTransform:"uppercase", whiteSpace:"nowrap" }}>{label}</span>
      <div style={{ flex:1, height:1, background:T.border }} />
    </div>
  );
}

function Toggle({ on, accent, onToggle }: { on: boolean; accent: string; onToggle: () => void }) {
  return (
    <button onClick={onToggle} style={{
      fontFamily:T.font, fontSize:9, letterSpacing:"0.12em",
      padding:"3px 9px", borderRadius:12,
      border:`1px solid ${on ? accent+"55" : T.btnBorder}`,
      background: on ? accent+"18" : T.btnBg,
      color: on ? accent : T.labelDim,
      cursor:"pointer", userSelect:"none", transition:"all 0.15s",
    }}>
      {on ? "ON" : "OFF"}
    </button>
  );
}

interface SliderRowProps {
  label: string; value: number; min: number; max: number; step: number;
  decimals?: number; unit?: string; accent: string; onChange: (v: number) => void;
}
function SliderRow({ label, value, min, max, step, decimals=2, unit="", accent, onChange }: SliderRowProps) {
  const safe = value ?? min;
  const pct  = Math.min(100, Math.max(0, ((safe-min)/(max-min))*100));
  return (
    <div style={{ marginBottom:16 }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:7 }}>
        <span style={{ fontFamily:T.font, fontSize:11, color:T.labelDim, letterSpacing:"0.04em" }}>{label}</span>
        <span style={{ fontFamily:T.mono, fontSize:11, color:T.labelMid, fontVariantNumeric:"tabular-nums" }}>{safe.toFixed(decimals)}{unit}</span>
      </div>
      <div style={{ position:"relative", height:2, background:T.trackBg, borderRadius:2 }}>
        <div style={{ position:"absolute", inset:0, width:`${pct}%`, background:accent+"55", borderRadius:2 }} />
        <div style={{ position:"absolute", top:"50%", left:`${pct}%`, transform:"translate(-50%,-50%)", width:10, height:10, borderRadius:"50%", background:accent, border:"1.5px solid #0c0c0c", pointerEvents:"none" }} />
        <input type="range" min={min} max={max} step={step} value={safe} onChange={e=>onChange(parseFloat(e.target.value))}
          style={{ position:"absolute", inset:"-6px 0", width:"100%", opacity:0, cursor:"pointer", height:14 }} />
      </div>
    </div>
  );
}

// ─── ExportBtn ────────────────────────────────────────────────────────────────
function ExportBtn({ label, sub, accent, disabled=false, active=false, onClick, fullWidth=false }:{
  label:string; sub?:string; accent:string; disabled?:boolean;
  active?:boolean; onClick:()=>void; fullWidth?:boolean;
}) {
  const [hov, setHov] = useState(false);
  return (
    <button disabled={disabled} onClick={onClick}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{
        width: fullWidth ? "100%" : undefined,
        flex: fullWidth ? undefined : 1,
        padding:"8px 10px",
        fontFamily:T.font, fontSize:11, letterSpacing:"0.04em",
        display:"flex", alignItems:"center", justifyContent:"space-between", gap:4,
        background: active ? accent+"14" : hov ? "#181818" : T.btnBg,
        border:`1px solid ${active ? accent+"55" : hov ? T.borderHover : T.btnBorder}`,
        color: active ? accent : disabled ? T.labelMuted : T.labelMid,
        borderRadius:4, cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.38 : 1, transition:"all 0.13s",
      }}
    >
      <span>{label}</span>
      {sub && <span style={{ fontFamily:T.mono, fontSize:9, color: active ? accent : T.labelMuted }}>{sub}</span>}
    </button>
  );
}

// ─── CopyBtn ──────────────────────────────────────────────────────────────────
function CopyBtn({ text, accent }: { text:string; accent:string }) {
  const [flash, setFlash] = useState(false);
  return (
    <button onClick={()=>{ navigator.clipboard.writeText(text).catch(()=>{}); setFlash(true); setTimeout(()=>setFlash(false),1500); }}
      style={{
        padding:"5px 10px", borderRadius:4, cursor:"pointer",
        fontFamily:T.font, fontSize:9, letterSpacing:"0.06em",
        background: flash ? accent+"18" : T.btnBg,
        border:`1px solid ${flash ? accent+"55" : T.btnBorder}`,
        color: flash ? accent : T.labelMid,
        transition:"all 0.15s",
      }}
    >{flash ? "Copied!" : "Copy"}</button>
  );
}

// ─── Lightweight syntax colouring ─────────────────────────────────────────────
function CodeBlock({ code, lang, accent }: { code:string; lang:"jsx"|"html"; accent:string }) {
  const lines = code.split("\n");

  if (lang === "jsx") {
    const KW = new Set(["import","export","default","return","from","const","function","let","const"]);
    return (
      <>
        {lines.map((line, li) => {
          if (/^\s*\/\//.test(line)) {
            return <span key={li} style={{ color:"#3c4c3c" }}>{line}{"\n"}</span>;
          }
          const tokens = line.split(/(\b(?:import|export|default|return|from|const|function|let)\b)/g);
          return (
            <span key={li}>
              {tokens.map((tok, ti) =>
                KW.has(tok)
                  ? <span key={ti} style={{ color: accent+"bb" }}>{tok}</span>
                  : tok.startsWith('"') || tok.startsWith("'") || tok.startsWith("`")
                  ? <span key={ti} style={{ color:"#88ccaa" }}>{tok}</span>
                  : /^\d+(\.\d+)?$/.test(tok.trim())
                  ? <span key={ti} style={{ color:"#cc9955" }}>{tok}</span>
                  : <span key={ti} style={{ color:"#7a8a9a" }}>{tok}</span>
              )}
              {"\n"}
            </span>
          );
        })}
      </>
    );
  }

  // HTML colouring
  return (
    <>
      {lines.map((line, li) => {
        const parts = line.split(/(<[^>]*>)/g);
        return (
          <span key={li}>
            {parts.map((part, pi) => {
              if (part.startsWith("<")) {
                const inner = part.slice(1, -1);
                const atParts = inner.split(/(\w[\w-]*=(?:"[^"]*"|'[^']*'))/g);
                return (
                  <span key={pi} style={{ color:"#8888bb" }}>
                    {"<"}
                    {atParts.map((ap, ai) => {
                      const m = ap.match(/^(\w[\w-]*)=(["'].*["'])$/);
                      if (m) return (
                        <span key={ai}>
                          <span style={{ color:"#88aadd" }}>{m[1]}</span>
                          <span style={{ color:"#555" }}>=</span>
                          <span style={{ color:"#88ccaa" }}>{m[2]}</span>
                        </span>
                      );
                      return <span key={ai}>{ap}</span>;
                    })}
                    {">"}
                  </span>
                );
              }
              return <span key={pi} style={{ color:"#6a7a8a" }}>{part}</span>;
            })}
            {"\n"}
          </span>
        );
      })}
    </>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [controls, setControls]             = useState<HalftoneControls>(DEFAULTS);
  const [isRecording, setIsRecording]       = useState(false);
  const [recordingTimer, setRecordingTimer] = useState(0);
  const [fps, setFps]                       = useState(0);
  const [dotCount, setDotCount]             = useState(0);
  const [customHex, setCustomHex]           = useState(rgb01ToHex(DEFAULTS.customR, DEFAULTS.customG, DEFAULTS.customB));

  // Shape source
  const [shapeMode, setShapeMode]       = useState<ShapeMode>("procedural");
  const [shapeDataUrl, setShapeDataUrl] = useState<string | null>(null);
  const [shapeName, setShapeName]       = useState<string | null>(null);

  // Right panel
  const [codeTab, setCodeTab]         = useState<"react"|"embed">("react");
  const [customScale, setCustomScale] = useState("3");

  const canvasRef    = useRef<HalftoneCanvasMethods>(null);
  const timerRef     = useRef<ReturnType<typeof setInterval>|null>(null);
  const colorRef     = useRef<HTMLInputElement>(null);
  const svgInputRef  = useRef<HTMLInputElement>(null);
  const pngInputRef  = useRef<HTMLInputElement>(null);

  const preset = COLOR_PRESETS[Math.round(controls.colorMode ?? 0)] ?? COLOR_PRESETS[0];
  const accent = controls.useCustomColor > 0.5 ? customHex : preset.accent;

  const set = useCallback(
    <K extends keyof HalftoneControls>(key: K) => (val: number) => setControls(p => ({ ...p, [key]: val })),
    []
  );

  const handleCustomColor = useCallback((hex: string) => {
    setCustomHex(hex);
    const [r,g,b] = hexToRgb01(hex);
    setControls(p => ({ ...p, customR:r, customG:g, customB:b }));
  }, []);

  const handleStats = useCallback((f: number, d: number) => { setFps(f); setDotCount(d); }, []);

  const handleRecordingChange = useCallback((rec: boolean) => {
    setIsRecording(rec);
    if (rec) {
      let e = 0;
      timerRef.current = setInterval(() => {
        e++; setRecordingTimer(e);
        if (e >= 5) { clearInterval(timerRef.current!); setRecordingTimer(0); }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setRecordingTimer(0);
    }
  }, []);

  const handleRecord = useCallback(() => {
    if (!isRecording) canvasRef.current?.startRecording(5000);
  }, [isRecording]);

  const handleReset = useCallback(() => {
    setControls(DEFAULTS);
    setCustomHex(rgb01ToHex(DEFAULTS.customR, DEFAULTS.customG, DEFAULTS.customB));
  }, []);

  const handleShapeFile = useCallback((file: File, mode: "svg"|"png") => {
    const reader = new FileReader();
    reader.onload = e => {
      const result = e.target?.result as string;
      setShapeDataUrl(result); setShapeMode(mode);
      setShapeName(file.name.length > 22 ? file.name.slice(0,20)+"…" : file.name);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearShape = useCallback(() => {
    setShapeMode("procedural"); setShapeDataUrl(null); setShapeName(null);
    if (svgInputRef.current) svgInputRef.current.value = "";
    if (pngInputRef.current) pngInputRef.current.value = "";
  }, []);

  const reactCode = genReactCode(controls, shapeMode);
  const activeCode = codeTab === "react" ? reactCode : EMBED_CODE;

  const btnBase: React.CSSProperties = {
    width:"100%", padding:"9px 12px",
    fontFamily:T.font, fontSize:11, letterSpacing:"0.04em",
    display:"flex", alignItems:"center", justifyContent:"space-between",
    background:T.btnBg, border:`1px solid ${T.btnBorder}`,
    color:T.labelMid, cursor:"pointer", borderRadius:4, transition:"all 0.15s",
  };

  return (
    <div style={{ display:"flex", width:"100%", height:"100vh", overflow:"hidden", background:T.bg }}>

      {/* ──────────────────────────────────────────────────────────────────────
          LEFT PANEL  (controls)
      ────────────────────────────────────────────────────────────────────── */}
      <aside style={{
        width:PANEL_W, flexShrink:0, display:"flex", flexDirection:"column",
        background:T.panel, borderRight:`1px solid ${T.border}`, overflow:"hidden",
      }}>
        {/* Header */}
        <div style={{ padding:"18px 20px 16px", borderBottom:`1px solid ${T.border}` }}>
          <div style={{ fontFamily:T.font, fontSize:13, color:T.textBright, letterSpacing:"-0.01em" }}>FX Halftone</div>
          <div style={{ fontFamily:T.font, fontSize:11, color:T.labelDim, marginTop:3 }}>by Arnab Dhar</div>
          <div style={{ fontFamily:T.font, fontSize:10, color:T.labelMuted, marginTop:2, letterSpacing:"0.03em" }}>Powered by <a href="https://www.flowtrix.co/" target="_blank" rel="noopener noreferrer" style={{ color:"#7aad6b", textDecoration:"none" }}>Flowtrix</a></div>
        </div>

        {/* Stats */}
        <div style={{ display:"flex", borderBottom:`1px solid ${T.border}` }}>
          {[{ k:"FPS",v: fps>0?String(fps):"—" },{ k:"DOTS",v: dotCount>0?dotCount.toLocaleString():"—" },{ k:"GL",v:"LIVE" }].map(({k,v},i)=>(
            <div key={k} style={{ flex:1, padding:"8px 0", textAlign:"center", borderRight: i<2?`1px solid ${T.border}`:"none" }}>
              <div style={{ fontFamily:T.font, fontSize:9, color:T.labelMuted, letterSpacing:"0.1em", marginBottom:2 }}>{k}</div>
              <div style={{ fontFamily:T.mono, fontSize:10, color: i===2?"#4ade80":T.labelMid }}>{v}</div>
            </div>
          ))}
        </div>

        {/* Scrollable controls */}
        <div style={{ flex:1, overflowY:"auto", padding:"4px 20px 20px", scrollbarWidth:"thin", scrollbarColor:`${T.border} transparent` }}>

          {/* ── SHAPE SOURCE ──────────────────────────────────────────── */}
          <Divider label="Shape Source" />
          <input ref={svgInputRef} type="file" accept=".svg,image/svg+xml" style={{ display:"none" }}
            onChange={e => { const f=e.target.files?.[0]; if(f) handleShapeFile(f,"svg"); }} />
          <input ref={pngInputRef} type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" style={{ display:"none" }}
            onChange={e => { const f=e.target.files?.[0]; if(f) handleShapeFile(f,"png"); }} />

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:5, marginBottom:10 }}>
            {([{key:"procedural",label:"Noise"},{key:"svg",label:"SVG"},{key:"png",label:"PNG"}] as const).map(({key,label})=>{
              const active = shapeMode===key;
              return (
                <button key={key} onClick={()=>{
                    if(key==="svg"){svgInputRef.current?.click();return;}
                    if(key==="png"){pngInputRef.current?.click();return;}
                    handleClearShape();
                  }}
                  style={{
                    fontFamily:T.font, fontSize:10, letterSpacing:"0.06em", padding:"6px 4px",
                    border:`1px solid ${active?accent+"88":T.btnBorder}`,
                    background: active?accent+"14":T.btnBg,
                    color: active?accent:T.labelDim,
                    borderRadius:4, cursor:"pointer", transition:"all 0.12s",
                  }}
                >{label}</button>
              );
            })}
          </div>

          {shapeName && (
            <div style={{
              display:"flex", alignItems:"center", justifyContent:"space-between",
              padding:"5px 8px", borderRadius:4,
              border:`1px solid ${accent}28`, background:accent+"0a", marginBottom:6,
            }}>
              <span style={{ fontFamily:T.mono, fontSize:9, color:accent }}>{shapeName}</span>
              <button onClick={handleClearShape} style={{ background:"none", border:"none", color:T.labelDim, cursor:"pointer", fontSize:14, padding:"0 0 0 6px" }}>×</button>
            </div>
          )}

          {/* ── COLOR ─────────────────────────────────────────────────── */}
          <Divider label="Color" />
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:6, marginBottom:14 }}>
            {COLOR_PRESETS.map(p=>{
              const active = Math.round(controls.colorMode??0)===p.id && !(controls.useCustomColor>0.5);
              return (
                <button key={p.id} onClick={()=>setControls(c=>({...c,colorMode:p.id,useCustomColor:0}))}
                  style={{
                    border:`1px solid ${active?p.accent+"80":T.border}`,
                    background: active?p.accent+"12":T.btnBg,
                    borderRadius:4, padding:"6px 4px 5px",
                    cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:4, transition:"all 0.12s",
                  }}
                >
                  <div style={{ width:"100%", height:18, borderRadius:3, background:p.gradient, opacity:active?1:0.45 }} />
                  <span style={{ fontFamily:T.font, fontSize:9, letterSpacing:"0.06em", color:active?p.accent:T.labelMuted }}>{p.label}</span>
                </button>
              );
            })}
          </div>

          <SliderRow label="Hue Shift" value={controls.hueShift??0} min={0} max={360} step={1} decimals={0} unit="°" accent={accent} onChange={set("hueShift")} />
          <div style={{ opacity:Math.round(controls.colorMode??0)===5?1:0.28, transition:"opacity 0.2s" }}>
            <SliderRow label="Gradient Speed" value={controls.gradientSpeed??0.3} min={0} max={2} step={0.05} accent={accent} onChange={set("gradientSpeed")} />
          </div>

          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
            <span style={{ fontFamily:T.font, fontSize:11, color:T.labelDim }}>Custom Color</span>
            <Toggle on={controls.useCustomColor>0.5} accent={customHex} onToggle={()=>setControls(p=>({...p,useCustomColor:p.useCustomColor>0.5?0:1}))} />
          </div>

          {controls.useCustomColor>0.5 && (
            <div style={{ marginBottom:16 }}>
              <label style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer", position:"relative" }}>
                <div style={{ width:32, height:20, borderRadius:4, background:customHex, border:`1px solid ${T.border}`, flexShrink:0 }} />
                <span style={{ fontFamily:T.mono, fontSize:11, color:T.labelMid }}>{customHex.toUpperCase()}</span>
                <div style={{ flex:1, height:4, borderRadius:2, background:"linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)", opacity:0.55 }} />
                <input ref={colorRef} type="color" value={customHex} onChange={e=>handleCustomColor(e.target.value)}
                  style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
              </label>
            </div>
          )}

          {/* ── HALFTONE ──────────────────────────────────────────────── */}
          <Divider label="Halftone" />
          <SliderRow label="Dot Size"     value={controls.dotSize}       min={0.05} max={1.0} step={0.01} accent={accent} onChange={set("dotSize")} />
          <SliderRow label="Grid Density" value={controls.gridDensity}   min={30}   max={200} step={5}    decimals={0}  accent={accent} onChange={set("gridDensity")} />
          <SliderRow label="Spacing"      value={controls.spacing}       min={0.4}  max={3.0} step={0.05} accent={accent} onChange={set("spacing")} />
          <SliderRow label="Contrast"     value={controls.contrast}      min={0.3}  max={4.0} step={0.05} accent={accent} onChange={set("contrast")} />
          <SliderRow label="Glow"         value={controls.glowIntensity} min={0}    max={3.0} step={0.05} accent={accent} onChange={set("glowIntensity")} />

          {/* ── MOTION ────────────────────────────────────────────────── */}
          <Divider label="Motion" />

          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
            <span style={{ fontFamily:T.font, fontSize:11, color:T.labelDim }}>Enable Animation</span>
            <Toggle on={controls.enableAnimation>0.5} accent={accent} onToggle={()=>setControls(p=>({...p,enableAnimation:p.enableAnimation>0.5?0:1}))} />
          </div>

          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
            <span style={{ fontFamily:T.font, fontSize:11, color:T.labelDim }}>Enable Noise</span>
            <Toggle on={controls.enableNoise>0.5} accent={accent} onToggle={()=>setControls(p=>({...p,enableNoise:p.enableNoise>0.5?0:1}))} />
          </div>

          <div style={{ opacity:controls.enableNoise>0.5?1:0.3, pointerEvents:controls.enableNoise>0.5?"auto":"none", transition:"opacity 0.2s" }}>
            <SliderRow label="Wave Speed"  value={controls.waveSpeed}  min={0}   max={2.0} step={0.05} accent={accent} onChange={set("waveSpeed")} />
            <SliderRow label="Wave Scale"  value={controls.waveScale}  min={0.3} max={8.0} step={0.1}  accent={accent} onChange={set("waveScale")} />
            <SliderRow label="Noise Depth" value={controls.distortion} min={0}   max={1.0} step={0.02} accent={accent} onChange={set("distortion")} />
          </div>

          {/* ── CURSOR ────────────────────────────────────────────────── */}
          <Divider label="Cursor" />
          <SliderRow label="Influence Radius"   value={controls.influenceRadius} min={0.05} max={1.2} step={0.01} accent={accent} onChange={set("influenceRadius")} />
          <SliderRow label="Influence Strength" value={controls.brightnessBoost} min={0}    max={4.0} step={0.1}  accent={accent} onChange={set("brightnessBoost")} />

          {/* Reset */}
          <button onClick={handleReset} style={{ ...btnBase, justifyContent:"center", marginTop:8, marginBottom:4 }}
            onMouseEnter={e=>{ (e.currentTarget as HTMLButtonElement).style.color=T.textPrimary; (e.currentTarget as HTMLButtonElement).style.borderColor=T.borderHover; }}
            onMouseLeave={e=>{ (e.currentTarget as HTMLButtonElement).style.color=T.labelDim;    (e.currentTarget as HTMLButtonElement).style.borderColor=T.btnBorder; }}
          >Reset defaults</button>
        </div>
      </aside>

      {/* ──────────────────────────────────────────────────────────────────────
          CANVAS AREA
      ────────────────────────────────────────────────────────────────────── */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0, position:"relative" }}>
        {/* Topbar */}
        <div style={{
          display:"flex", alignItems:"center", justifyContent:"space-between",
          padding:"0 20px", height:40, flexShrink:0,
          background:T.bg, borderBottom:`1px solid ${T.border}`,
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontFamily:T.font, fontSize:11, color:T.labelDim }}>Canvas</span>
            <span style={{ color:T.border }}>·</span>
            <span style={{ fontFamily:T.font, fontSize:11, color:T.labelMuted }}>Move cursor to interact</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ display:"flex", alignItems:"center", gap:6, padding:"3px 10px", borderRadius:12, border:`1px solid ${accent}28`, background:accent+"0c" }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background:accent, flexShrink:0 }} />
              <span style={{ fontFamily:T.font, fontSize:10, color:accent, letterSpacing:"0.04em" }}>
                {controls.useCustomColor>0.5 ? `Custom ${customHex.toUpperCase()}` : preset.label}
              </span>
            </div>
            <div style={{ width:6, height:6, borderRadius:"50%", background:"#4ade80", flexShrink:0 }} />
          </div>
        </div>

        {/* WebGL canvas */}
        <div style={{ flex:1, minHeight:0, overflow:"hidden", position:"relative" }}>
          <HalftoneCanvas
            ref={canvasRef} controls={controls}
            shapeMode={shapeMode} shapeDataUrl={shapeDataUrl}
            onRecordingChange={handleRecordingChange}
            onStatsChange={handleStats}
          />
          {isRecording && (
            <div style={{
              position:"absolute", top:16, right:16,
              display:"flex", alignItems:"center", gap:8,
              padding:"6px 14px", borderRadius:20,
              border:"1px solid #166534", background:"#052e16cc",
              fontFamily:T.font, fontSize:11, color:"#4ade80",
            }}>
              <span style={{ width:6, height:6, borderRadius:"50%", background:"#4ade80", display:"inline-block" }} />
              Recording {recordingTimer}s / 5s
            </div>
          )}
          <div style={{
            position:"absolute", bottom:16, right:20,
            fontFamily:T.mono, fontSize:9, color:"#1a1a1a",
            letterSpacing:"0.1em", userSelect:"none", pointerEvents:"none",
          }}>HALFTONE MOTION · WebGL</div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────
          RIGHT PANEL  (Export & Code)  — same width as left panel
      ────────────────────────────────────────────────────────────────────── */}
      <aside style={{
        width:PANEL_W, flexShrink:0, display:"flex", flexDirection:"column",
        background:T.panel, borderLeft:`1px solid ${T.border}`, overflow:"hidden",
      }}>
        {/* Header */}
        <div style={{ padding:"18px 20px 16px", borderBottom:`1px solid ${T.border}` }}>
          <div style={{ fontFamily:T.font, fontSize:13, color:T.textBright, letterSpacing:"-0.01em" }}>Export & Code</div>
          <div style={{ fontFamily:T.font, fontSize:11, color:T.labelDim, marginTop:3 }}>Capture · Share · Integrate</div>
        </div>

        {/* Scrollable */}
        <div style={{ flex:1, overflowY:"auto", padding:"4px 20px 20px", scrollbarWidth:"thin", scrollbarColor:`${T.border} transparent` }}>

          {/* ── IMAGE EXPORT ─────────────────────────────────────────── */}
          <Divider label="Image Export" />

          {/* PNG */}
          <div style={{ marginBottom:14 }}>
            <div style={{ fontFamily:T.font, fontSize:9, color:T.labelMuted, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:7 }}>PNG</div>
            <div style={{ display:"flex", gap:5, marginBottom:5 }}>
              <ExportBtn label="1×" accent={accent} onClick={()=>canvasRef.current?.exportPNG(1)} />
              <ExportBtn label="2×" accent={accent} onClick={()=>canvasRef.current?.exportPNG(2)} />
            </div>
            {/* Custom scale */}
            <div style={{ display:"flex", gap:5, alignItems:"stretch" }}>
              <div style={{
                flex:1, display:"flex", alignItems:"center", gap:4, padding:"6px 8px",
                borderRadius:4, border:`1px solid ${T.btnBorder}`, background:T.btnBg,
              }}>
                <input type="number" min={0.5} max={10} step={0.5} value={customScale}
                  onChange={e=>setCustomScale(e.target.value)}
                  style={{ width:32, background:"none", border:"none", outline:"none", fontFamily:T.mono, fontSize:11, color:T.labelMid }}
                />
                <span style={{ fontFamily:T.mono, fontSize:10, color:T.labelMuted }}>×</span>
              </div>
              <ExportBtn label="Export" accent={accent}
                onClick={()=>{ const s=parseFloat(customScale); if(!isNaN(s)&&s>0) canvasRef.current?.exportPNG(s); }}
              />
            </div>
          </div>

          {/* JPEG */}
          <div style={{ marginBottom:10 }}>
            <div style={{ fontFamily:T.font, fontSize:9, color:T.labelMuted, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:7 }}>JPEG</div>
            <ExportBtn label="Export JPEG" sub="q 0.92" accent={accent} fullWidth onClick={()=>canvasRef.current?.exportJPEG(0.92)} />
          </div>

          {/* SVG */}
          <div style={{ marginBottom:4 }}>
            <div style={{ fontFamily:T.font, fontSize:9, color:T.labelMuted, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:7 }}>SVG</div>
            <ExportBtn label="Export SVG" sub="embedded" accent={accent} fullWidth onClick={()=>canvasRef.current?.exportSVG()} />
            <div style={{ fontFamily:T.font, fontSize:9, color:T.labelMuted, marginTop:6, lineHeight:1.55 }}>
              Canvas frame wrapped in an SVG container.
            </div>
          </div>

          {/* ── VIDEO ─────────────────────────────────────────────────── */}
          <Divider label="Video" />
          <ExportBtn
            label={isRecording ? `● Rec ${recordingTimer}s / 5s` : "Record WebM"}
            sub={isRecording ? undefined : "5 sec"}
            accent={isRecording ? "#4ade80" : accent}
            active={isRecording}
            fullWidth
            onClick={handleRecord}
          />
          {isRecording && (
            <div style={{ marginTop:8, height:2, borderRadius:2, background:T.trackBg, overflow:"hidden" }}>
              <div style={{ height:"100%", background:"#4ade80", width:`${(recordingTimer/5)*100}%`, transition:"width 1s linear" }} />
            </div>
          )}

          {/* ── CODE ──────────────────────────────────────────────────── */}
          <Divider label="Code" />

          {/* Tab switcher */}
          <div style={{ display:"flex", gap:4, marginBottom:10 }}>
            {(["react","embed"] as const).map(tab=>(
              <button key={tab} onClick={()=>setCodeTab(tab)} style={{
                flex:1, padding:"6px 8px", borderRadius:4,
                fontFamily:T.font, fontSize:10, letterSpacing:"0.06em",
                cursor:"pointer", transition:"all 0.12s",
                border:`1px solid ${codeTab===tab ? accent+"66" : T.btnBorder}`,
                background: codeTab===tab ? accent+"14" : T.btnBg,
                color: codeTab===tab ? accent : T.labelDim,
              }}>
                {tab==="react" ? "React" : "Embed"}
              </button>
            ))}
          </div>

          {/* Code box */}
          <div style={{ borderRadius:6, border:`1px solid ${T.border}`, background:T.codeBg, overflow:"hidden" }}>
            {/* Topbar */}
            <div style={{
              display:"flex", alignItems:"center", justifyContent:"space-between",
              padding:"7px 10px 7px 12px",
              borderBottom:`1px solid ${T.border}`, background:"#090909",
            }}>
              <span style={{ fontFamily:T.mono, fontSize:9, color:T.labelMuted, letterSpacing:"0.1em" }}>
                {codeTab==="react" ? "JSX" : "HTML"}
              </span>
              <CopyBtn text={activeCode} accent={accent} />
            </div>

            {/* Code */}
            <pre style={{
              margin:0, padding:"12px 14px",
              fontFamily:T.mono, fontSize:9, lineHeight:1.75,
              color:"#7a8a9a",
              overflowX:"auto", overflowY:"auto", maxHeight:280,
              whiteSpace:"pre",
              scrollbarWidth:"thin", scrollbarColor:`${T.border} transparent`,
            }}>
              <CodeBlock code={activeCode} lang={codeTab==="react"?"jsx":"html"} accent={accent} />
            </pre>
          </div>

          {codeTab==="react" && (
            <div style={{ fontFamily:T.font, fontSize:9, color:T.labelMuted, marginTop:8, lineHeight:1.6 }}>
              npm: <span style={{ fontFamily:T.mono, color:accent+"99" }}>halftone-motion-generator</span>
            </div>
          )}

          {/* ── RESET ─────────────────────────────────────────────────── */}
          <div style={{ marginTop:22, borderTop:`1px solid ${T.border}`, paddingTop:16 }}>
            <button onClick={handleReset} style={{ ...btnBase, justifyContent:"center" }}
              onMouseEnter={e=>{ (e.currentTarget as HTMLButtonElement).style.color=T.textPrimary; (e.currentTarget as HTMLButtonElement).style.borderColor=T.borderHover; }}
              onMouseLeave={e=>{ (e.currentTarget as HTMLButtonElement).style.color=T.labelDim;    (e.currentTarget as HTMLButtonElement).style.borderColor=T.btnBorder; }}
            >Reset defaults</button>
          </div>

        </div>
      </aside>
    </div>
  );
}