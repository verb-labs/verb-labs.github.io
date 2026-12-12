// The Coase site's one animation, drawn in code with Remotion (no video). Build: `npm run build` here (writes ../site.js).
// The parts are the same drawings as the architecture page, smaller: the agent is the brain; Coase gives it
// eyes and hands on a page, ears and a voice on a call.
import React from "react";
import { createRoot } from "react-dom/client";
import { Ear as LucideEar, Eye as LucideEye, Hand as LucideHand, Speech as LucideSpeech } from "lucide-react";
import { Player } from "@remotion/player";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";

const C = {
  ink: "#0B0B0F", muted: "#6B7280", faint: "#9CA3AF", line: "#E5E7EB", wire: "#D1D5DB",
  brain: "#D97757", eyes: "#2D3BFF", hands: "#FF6B5B", ears: "#5E8F0F", earsFill: "#A6E22E", voice: "#B07800", voiceFill: "#FFB627",
};
const FONT = 'Inter, ui-sans-serif, -apple-system, "Segoe UI", sans-serif';
const ease = Easing.bezier(0.4, 0, 0.2, 1);
const tween = (f, a, b) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

const ClaudeMark = ({ cx, cy, r, spin = 0 }) => (
  <g transform={`rotate(${spin} ${cx} ${cy})`}>
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <line key={i} x1={cx + Math.cos(a) * r * 0.22} y1={cy + Math.sin(a) * r * 0.22} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r}
        stroke={C.brain} strokeWidth={r * 0.2} strokeLinecap="round" />;
    })}
  </g>
);

const LOBES = [[-0.5, -0.22, 0.36], [-0.22, -0.46, 0.34], [-0.62, 0.2, 0.32], [-0.3, 0.32, 0.36],
  [0.5, -0.22, 0.36], [0.22, -0.46, 0.34], [0.62, 0.2, 0.32], [0.3, 0.32, 0.36], [0, -0.12, 0.5]];
const Brain = ({ cx, cy, s, spin }) => {
  const sw = Math.max(2.5, s * 0.035);
  return (
    <g>
      {LOBES.map(([x, y, r], i) => <circle key={"o" + i} cx={cx + x * s} cy={cy + y * s} r={r * s + sw} fill={C.brain} />)}
      {LOBES.map(([x, y, r], i) => <circle key={"i" + i} cx={cx + x * s} cy={cy + y * s} r={r * s} fill="#fff" />)}
      <ClaudeMark cx={cx} cy={cy} r={s * 0.3} spin={spin} />
    </g>
  );
};

const Eye = ({ cx, cy, s, look, blink }) => {
  const h = s * 0.42 * (1 - 0.85 * blink);
  return (
    <g>
      <circle cx={cx} cy={cy} r={s} fill={C.eyes} />
      {[-1, 1].map((d) => <rect key={d} x={cx + d * s * 0.3 - s * 0.11 + look * s * 0.12} y={cy - h / 2 - s * 0.04} width={s * 0.22} height={h} rx={s * 0.11} fill="#fff" />)}
    </g>
  );
};
const Hand = ({ cx, cy, s, rot }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${s / 50}) translate(-50 -50)`}>
    <rect width="100" height="100" rx="26" fill={C.hands} />
    <LucideHand x={22} y={22} width={56} height={56} color="#fff" strokeWidth={2.2} />
  </g>
);
const Arcs = ({ cx, cy, s, on, t, side, color }) => [0, 1, 2].map((i) => {
  const op = on ? Math.max(0, Math.sin(t / 4 - i * 0.9)) : 0;
  const r = s * (1.14 + i * 0.17), x = cx + side * r * 0.87;
  return <path key={i} d={`M ${x} ${cy - r * 0.5} A ${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${x} ${cy + r * 0.5}`} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" opacity={op} />;
});
const Ear = ({ cx, cy, s, on, t }) => (
  <g>
    <Arcs cx={cx} cy={cy} s={s} on={on} t={t} side={-1} color={C.ears} />
    <circle cx={cx} cy={cy} r={s} fill={C.earsFill} />
    <LucideEar x={cx - s * 0.6} y={cy - s * 0.6} width={s * 1.2} height={s * 1.2} color="#fff" strokeWidth={2.4} />
  </g>
);
const Voice = ({ cx, cy, s, on, t }) => (
  <g>
    <Arcs cx={cx} cy={cy} s={s} on={on} t={t} side={1} color={C.voice} />
    <circle cx={cx} cy={cy} r={s} fill={C.voiceFill} />
    <LucideSpeech x={cx - s * 0.58} y={cy - s * 0.58} width={s * 1.16} height={s * 1.16} color="#fff" strokeWidth={2.4} />
  </g>
);
const Pill = ({ x, y, label, color }) => {
  const w = label.length * 7.2 + 24;
  return (
    <g>
      <rect x={x - w / 2} y={y - 14} width={w} height="28" rx="14" fill={color} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">{label}</text>
    </g>
  );
};

// One small animated icon per part, each in its Verb Labs shape. They take turns: eyes look and blink, the hand
// waves, sound comes in to the ear and goes out from the voice.
const BOX = 80, S = 30, CYCLE = 240, TURN = 60;
const ORDER = ["eyes", "hands", "ears", "voice"];
function PartIcon({ part }) {
  const f = useCurrentFrame();
  const i = ORDER.indexOf(part);
  const c = (f - i * TURN + CYCLE) % CYCLE, live = c < TURN;
  const cx = BOX / 2, cy = BOX / 2 + (live ? Math.sin((c / TURN) * Math.PI) * -3 : 0);
  let body;
  if (part === "eyes") {
    const look = live ? Math.sin(c / 7) : 0;
    const blink = live && c > 44 && c < 54 ? Math.sin(((c - 44) / 10) * Math.PI) : 0;
    const h = S * 0.62 * (1 - 0.85 * blink);
    body = <g>
      <rect x={cx - S} y={cy - S} width={S * 2} height={S * 2} rx={S * 0.38} fill={C.eyes} />
      {[-1, 1].map((d) => <rect key={d} x={cx + d * S * 0.32 - S * 0.12 + look * S * 0.14} y={cy - h / 2} width={S * 0.24} height={h} rx={S * 0.12} fill="#fff" />)}
    </g>;
  } else if (part === "hands") {
    const rot = live ? Math.sin(c / 4) * 10 : 0;
    body = <g>
      <circle cx={cx} cy={cy} r={S} fill={C.hands} />
      <g transform={`rotate(${rot} ${cx} ${cy + 10})`}><LucideHand x={cx - S * 0.55} y={cy - S * 0.55} width={S * 1.1} height={S * 1.1} color="#fff" strokeWidth={2.4} /></g>
    </g>;
  } else if (part === "ears") {
    body = <g>
      <Arcs cx={cx} cy={cy + 4} s={S} on={live} t={c} side={-1} color={C.ears} />
      <path d={`M ${cx - S} ${cy + S} V ${cy} A ${S} ${S} 0 0 1 ${cx + S} ${cy} V ${cy + S} Z`} fill={C.earsFill} />
      <LucideEar x={cx - S * 0.5} y={cy - S * 0.42} width={S} height={S} color="#fff" strokeWidth={2.5} />
    </g>;
  } else {
    body = <g>
      <Arcs cx={cx} cy={cy + 6} s={S} on={live} t={c} side={1} color={C.voice} />
      <path d={`M ${cx} ${cy - S * 0.95} L ${cx + S * 1.02} ${cy + S * 0.86} L ${cx - S * 1.02} ${cy + S * 0.86} Z`} fill={C.voiceFill} stroke={C.voiceFill} strokeWidth={S * 0.3} strokeLinejoin="round" />
      <LucideSpeech x={cx - S * 0.4} y={cy - S * 0.22} width={S * 0.8} height={S * 0.8} color="#fff" strokeWidth={2.6} />
    </g>;
  }
  return <AbsoluteFill style={{ background: "transparent" }}><svg viewBox={`0 0 ${BOX} ${BOX}`} width="100%" height="100%">{body}</svg></AbsoluteFill>;
}

for (const el of document.querySelectorAll("[data-part]")) createRoot(el).render(
  <Player component={PartIcon} inputProps={{ part: el.dataset.part }} durationInFrames={CYCLE} fps={30} compositionWidth={BOX} compositionHeight={BOX}
    style={{ width: "100%", height: "100%" }} autoPlay loop controls={false} clickToPlay={false} doubleClickToFullscreen={false}
    spaceKeyToPlayOrPause={false} acknowledgeRemotionLicense />,
);

// The Coase extension's Chrome Web Store page. Empty until it is listed; the button says so instead of linking nowhere.
const EXTENSION_URL = "";
const store = document.getElementById("store");
if (store) {
  if (EXTENSION_URL) { store.href = EXTENSION_URL; store.target = "_blank"; store.rel = "noopener"; }
  else { store.textContent = "Not listed yet"; store.setAttribute("aria-disabled", "true"); }
}

// The one line people paste into their agent. It points at this site's setup file, wherever the site is served.
const line = document.getElementById("line");
if (line) {
  const setup = new URL("setup.md", location.href).href;
  line.textContent = `Set up Coase for me: ${setup}`;
  const btn = document.getElementById("copy");
  btn.onclick = async () => {
    await navigator.clipboard.writeText(line.textContent);
    btn.textContent = "Copied";
    setTimeout(() => (btn.textContent = "Copy"), 1600);
  };
}
