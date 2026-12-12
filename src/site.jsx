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

// The hero film: a request typed into Claude Code, Coase doing it in Chrome, and the answer. Drawn in code, looped.
const FW = 1040, FH = 600, FILM = 330, LEFT = 380, TOP = 40, BAR = 44;
const glide = Easing.bezier(0.22, 1, 0.36, 1);
const PROMPT = "Book a table for four on Friday at 7.";
const REPLY = "Done. You have a table for 4 on Friday, Dec 18 at 7:00 PM. The confirmation is in your email.";
const MOVES = [
  [0, 930, 540], [96, 930, 540], [118, 511, 236], [138, 511, 236], [158, 717, 236], [172, 717, 236],
  [192, 700, 325], [204, 700, 325], [224, 508, 404], [FILM, 508, 404],
];
const CLICKS = [122, 162, 196, 228];
const SLOTS = ["6:00", "6:30", "7:00", "7:30", "8:00"];
const mono = 'ui-monospace, "SF Mono", Menlo, monospace';

function cursorAt(f) {
  for (let i = 0; i < MOVES.length - 1; i++) {
    const [a, ax, ay] = MOVES[i], [b, bx, by] = MOVES[i + 1];
    if (f <= b) {
      const t = interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: glide });
      return [ax + (bx - ax) * t, ay + (by - ay) * t];
    }
  }
  return MOVES[MOVES.length - 1].slice(1);
}
const typed = (text, f, a, b) => text.slice(0, Math.floor(interpolate(f, [a, b], [0, text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
const abs = (x, y, w, h, style = {}) => ({ position: "absolute", left: x, top: y, width: w, height: h, ...style });

function Film() {
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 10, FILM - 16, FILM], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const party = f >= CLICKS[0] ? "4 people" : "2 people";
  const date = f >= CLICKS[1] ? "Fri, Dec 18" : "Today";
  const picked = f >= CLICKS[2];
  const booked = f >= CLICKS[3] + 6;
  const bookedIn = interpolate(f, [CLICKS[3] + 6, CLICKS[3] + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: glide });
  const working = f >= 64 && f < 244;
  const [cx, cy] = cursorAt(f);
  const lastClick = CLICKS.filter((c) => c <= f).pop();
  const pulse = lastClick !== undefined ? interpolate(f - lastClick, [0, 14], [0, 1], { extrapolateRight: "clamp" }) : 1;
  // The eyes reading the page: a cobalt line sweeping down, once before acting and once to check the result.
  const scan = (a, b) => (f >= a && f <= b ? interpolate(f, [a, b], [TOP + BAR, FH]) : null);
  const scanY = scan(70, 94) ?? scan(CLICKS[3] + 10, CLICKS[3] + 30);
  const field = (x, label, value, hot) => (
    <div style={abs(x, 130, 190, 44, { border: `1.5px solid ${hot ? C.ink : C.line}`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", fontSize: 15, fontWeight: 500, color: C.ink, background: "#fff" })}>
      {value}<span style={{ color: C.muted, fontSize: 11 }}>▼</span>
      <div style={{ position: "absolute", top: -24, left: 0, fontSize: 11.5, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: C.muted }}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#fff", fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      {/* Window */}
      <div style={abs(0, 0, FW, TOP, { background: "#F3F4F6", borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", gap: 8, paddingLeft: 18 })}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 11, height: 11, borderRadius: 6, background: "#D1D5DB" }} />)}
      </div>
      {/* Claude Code */}
      <div style={abs(0, TOP, LEFT, FH - TOP, { background: C.ink, padding: "22px 26px", color: "#F3F4F6", fontFamily: mono, fontSize: 15.5, lineHeight: 1.6 })}>
        <div style={{ fontSize: 12, color: "#9CA3AF", letterSpacing: ".04em", marginBottom: 22 }}>Claude Code</div>
        <div style={{ opacity: fade, display: "flex", gap: 10 }}>
          <span style={{ color: "#9CA3AF" }}>›</span>
          <span>{typed(PROMPT, f, 14, 58)}{f < 62 && Math.floor(f / 8) % 2 === 0 ? <span style={{ background: "#F3F4F6" }}>&nbsp;</span> : null}</span>
        </div>
        {working && <div style={{ opacity: fade, marginTop: 22, color: "#9CA3AF", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: C.eyes, opacity: 0.5 + 0.5 * Math.sin(f / 4) }} />
          Using Coase in Chrome{".".repeat(1 + (Math.floor(f / 10) % 3))}
        </div>}
        {f >= 244 && <div style={{ opacity: fade, marginTop: 22, display: "flex", gap: 10 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: C.earsFill, marginTop: 8, flex: "none" }} />
          <span style={{ color: "#E5E7EB" }}>{typed(REPLY, f, 246, 290)}</span>
        </div>}
      </div>
      {/* Chrome */}
      <div style={abs(LEFT, TOP, FW - LEFT, BAR, { borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", padding: "0 16px" })}>
        <div style={{ flex: 1, height: 26, borderRadius: 13, background: "#F3F4F6", display: "flex", alignItems: "center", padding: "0 14px", fontSize: 12.5, color: C.muted }}>Reservations</div>
      </div>
      <div style={{ ...abs(LEFT, TOP + BAR, FW - LEFT, FH - TOP - BAR), opacity: fade }}>
        {!booked ? <div style={{ position: "absolute", inset: 0 }}>
          <div style={abs(36, 30, 500, 40, { fontFamily: '"Familjen Grotesk", Inter, sans-serif', fontWeight: 600, fontSize: 30, letterSpacing: "-0.02em", color: C.ink })}>Book a table</div>
          <div style={abs(36, 72, 500, 20, { fontSize: 14.5, color: C.muted })}>Choose a party size, a date and a time.</div>
          {field(36, "Party", party, f >= CLICKS[0] && f < CLICKS[0] + 20)}
          {field(242, "Date", date, f >= CLICKS[1] && f < CLICKS[1] + 20)}
          <div style={abs(36, 196, 200, 16, { fontSize: 11.5, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: C.muted })}>Time</div>
          {SLOTS.map((t, i) => {
            const on = picked && t === "7:00";
            return <div key={t} style={abs(36 + i * 116, 220, 104, 42, { borderRadius: 10, border: `1.5px solid ${on ? C.ink : C.line}`, background: on ? C.ink : "#fff", color: on ? "#fff" : C.ink, display: "grid", placeItems: "center", fontSize: 15, fontWeight: 500 })}>{t} PM</div>;
          })}
          <div style={abs(36, 296, 184, 48, { borderRadius: 10, background: C.ink, color: "#fff", display: "grid", placeItems: "center", fontSize: 15.5, fontWeight: 600 })}>Reserve</div>
        </div> : <div style={{ position: "absolute", inset: 0, opacity: bookedIn, transform: `translateY(${(1 - bookedIn) * 10}px)` }}>
          <div style={abs(36, 40, 44, 44, { borderRadius: 12, background: C.earsFill, display: "grid", placeItems: "center", fontSize: 22, color: C.ink, fontWeight: 700 })}>✓</div>
          <div style={abs(36, 104, 560, 40, { fontFamily: '"Familjen Grotesk", Inter, sans-serif', fontWeight: 600, fontSize: 30, letterSpacing: "-0.02em", color: C.ink })}>You're booked.</div>
          <div style={abs(36, 150, 560, 24, { fontSize: 17, color: C.ink })}>Table for 4 · Friday, Dec 18 · 7:00 PM</div>
          <div style={abs(36, 180, 560, 24, { fontSize: 14.5, color: C.muted })}>We sent the confirmation to your email.</div>
        </div>}
        {scanY !== null && <div style={abs(0, scanY - TOP - BAR - 40, FW - LEFT, 40, { background: `linear-gradient(to bottom, transparent, ${C.eyes}1F)`, borderBottom: `2px solid ${C.eyes}` })} />}
      </div>
      {/* The hands: a pointer, with a ring on each click */}
      {f >= 90 && f < 244 && <div style={{ position: "absolute", left: cx, top: cy, opacity: fade }}>
        {pulse < 1 && <div style={{ position: "absolute", left: -18 * pulse - 4, top: -18 * pulse - 4, width: 8 + 36 * pulse, height: 8 + 36 * pulse, borderRadius: "50%", border: `2px solid ${C.hands}`, opacity: 1 - pulse }} />}
        <svg width="22" height="26" viewBox="0 0 22 26" style={{ position: "absolute", left: -3, top: -2 }}><path d="M3 2 L3 21 L8 16.5 L11.5 24 L15 22.5 L11.5 15 L18 15 Z" fill={C.ink} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      </div>}
    </AbsoluteFill>
  );
}

const filmEl = document.getElementById("film");
if (filmEl) createRoot(filmEl).render(
  <Player component={Film} durationInFrames={FILM} fps={30} compositionWidth={FW} compositionHeight={FH}
    style={{ width: "100%", aspectRatio: `${FW} / ${FH}` }} autoPlay loop controls={false} clickToPlay={false}
    doubleClickToFullscreen={false} spaceKeyToPlayOrPause={false} acknowledgeRemotionLicense />,
);

for (const el of document.querySelectorAll("[data-part]")) createRoot(el).render(
  <Player component={PartIcon} inputProps={{ part: el.dataset.part }} durationInFrames={CYCLE} fps={30} compositionWidth={BOX} compositionHeight={BOX}
    style={{ width: "100%", height: "100%" }} autoPlay loop controls={false} clickToPlay={false} doubleClickToFullscreen={false}
    spaceKeyToPlayOrPause={false} acknowledgeRemotionLicense />,
);

// The one line people paste into their agent. It points at this site's setup file, wherever the site is served.
const setupLine = `Set up Coase for me: ${new URL("setup.md", location.href).href}`;
for (const bar of document.querySelectorAll("[data-copyline]")) {
  const code = bar.querySelector("code"), btn = bar.querySelector("button");
  code.textContent = setupLine;
  btn.onclick = async () => {
    await navigator.clipboard.writeText(setupLine);
    btn.textContent = "Copied";
    setTimeout(() => (btn.textContent = "Copy"), 1600);
  };
}
