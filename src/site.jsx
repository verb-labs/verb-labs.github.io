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

// The hero film, drawn in code and looped. A Claude Code terminal in front of a real-looking Chrome window: the request,
// then each Coase tool call as it happens, while Chrome shows what Coase really shows (the blue "Coase" tab group, the
// debugger bar, the toolbar icon) and the page being read and filled in.
const FW = 1200, FH = 700, FILM = 390;
const glide = Easing.bezier(0.22, 1, 0.36, 1);
const mono = 'ui-monospace, "SF Mono", Menlo, monospace';
const headFont = '"Familjen Grotesk", Inter, sans-serif';
const GBLUE = "#1A73E8";
const PROMPT = "Book a table for four on Friday at 7 at Bistro Nove.";
const REPLY = "Done. You have a table for 4 on Friday, Dec 18 at 7:00 PM. The confirmation is in your email.";
const T = { submit: 54, open: 60, scan: [70, 94], moveIn: 98, c1: 124, c2: 164, c3: 198, c4: 232, booked: 238, finish: 262, reply: [272, 318] };
const MOVES = [
  [0, 1040, 640], [T.moveIn, 1040, 640], [120, 575, 318], [140, 575, 318], [160, 781, 318], [174, 781, 318],
  [194, 764, 409], [208, 764, 409], [228, 572, 480], [FILM, 572, 480],
];
const SLOTS = ["6:00", "6:30", "7:00", "7:30", "8:00"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const abs = (x, y, w, h, style = {}) => ({ position: "absolute", left: x, top: y, width: w, height: h, ...style });
const typed = (text, f, a, b) => text.slice(0, Math.floor(interpolate(f, [a, b], [0, text.length], clamp)));
const appear = (f, at) => interpolate(f, [at, at + 8], [0, 1], clamp);

function cursorAt(f) {
  for (let i = 0; i < MOVES.length - 1; i++) {
    const [a, ax, ay] = MOVES[i], [b, bx, by] = MOVES[i + 1];
    if (f <= b) {
      const t = interpolate(f, [a, b], [0, 1], { ...clamp, easing: glide });
      return [ax + (bx - ax) * t, ay + (by - ay) * t];
    }
  }
  return MOVES[MOVES.length - 1].slice(1);
}

const CoaseMark = ({ size }) => (
  <svg width={size} height={size} viewBox="20 20 160 160"><path d="M100 20 A80 80 0 1 0 180 100 L100 100 Z" fill="#2B4BFF" /><rect x="112" y="20" width="68" height="68" fill="#FF5B3A" /></svg>
);

function Chrome({ f }) {
  const X = 300, W = FW - X;
  const opened = f >= T.open, attached = f >= T.open + 2 && f < T.finish + 4;
  const tabIn = appear(f, T.open);
  const party = f >= T.c1 ? "4 people" : "2 people";
  const date = f >= T.c2 ? "Fri, Dec 18" : "Today";
  const picked = f >= T.c3, booked = f >= T.booked;
  const bookedIn = interpolate(f, [T.booked, T.booked + 14], [0, 1], { ...clamp, easing: glide });
  const scanY = f >= T.scan[0] && f <= T.scan[1] ? interpolate(f, T.scan, [112, FH]) : f >= T.booked + 4 && f <= T.booked + 26 ? interpolate(f, [T.booked + 4, T.booked + 26], [112, FH]) : null;
  const hot = (c) => f >= c && f < c + 18;
  const field = (x, label, value, c) => (
    <>
      <div style={abs(x, 276, 190, 14, { fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: C.muted })}>{label}</div>
      <div style={abs(x, 296, 190, 44, { border: `1.5px solid ${hot(c) ? C.ink : C.line}`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", fontSize: 15, fontWeight: 500, color: C.ink, background: "#fff", boxSizing: "border-box" })}>{value}<span style={{ color: C.muted, fontSize: 10 }}>▼</span></div>
    </>
  );
  return (
    <div style={abs(X, 0, W, FH, { background: "#fff", borderLeft: `1px solid ${C.line}` })}>
      {/* Tab strip */}
      <div style={abs(0, 0, W, 40, { background: "#DEE1E6" })}>
        <div style={{ position: "absolute", left: 16, top: 14, display: "flex", gap: 8 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: "#C4C7CC" }} />)}</div>
        <div style={abs(84, 6, 190, 34, { background: opened ? "transparent" : "#fff", borderRadius: "10px 10px 0 0", display: "flex", alignItems: "center", gap: 8, padding: "0 12px", fontSize: 12.5, color: "#3C4043", boxSizing: "border-box" })}>
          <div style={{ width: 14, height: 14, borderRadius: 7, border: "1.5px solid #9AA0A6", boxSizing: "border-box" }} />New Tab
        </div>
        <div style={{ opacity: tabIn, transform: `translateY(${(1 - tabIn) * 8}px)` }}>
          <div style={abs(286, 11, 60, 22, { background: GBLUE, color: "#fff", borderRadius: 6, fontSize: 12, fontWeight: 600, display: "grid", placeItems: "center" })}>Coase</div>
          <div style={abs(352, 6, 230, 34, { background: "#fff", borderRadius: "10px 10px 0 0", display: "flex", alignItems: "center", gap: 8, padding: "0 12px", fontSize: 12.5, color: "#202124", boxSizing: "border-box", whiteSpace: "nowrap", overflow: "hidden" })}>
            <div style={{ width: 14, height: 14, borderRadius: 4, background: "#7A2E2E", flex: "none" }} />{booked ? "You're booked · Bistro Nove" : "Book a table · Bistro Nove"}
          </div>
          <div style={abs(286, 38, 296, 2, { background: GBLUE })} />
        </div>
        <div style={abs(opened ? 592 : 284, 10, 22, 22, { fontSize: 18, color: "#5F6368", display: "grid", placeItems: "center" })}>+</div>
      </div>
      {/* Toolbar */}
      <div style={abs(0, 40, W, 40, { background: "#fff", display: "flex", alignItems: "center", gap: 14, padding: "0 14px", boxSizing: "border-box", fontSize: 16, color: "#5F6368" })}>
        <span>←</span><span>→</span><span>↻</span>
        <div style={{ flex: 1, height: 28, borderRadius: 14, background: "#F1F3F4", display: "flex", alignItems: "center", padding: "0 14px", fontSize: 13, color: opened ? "#202124" : "#80868B" }}>{opened ? "bistronove.com/reservations" : "Search Google or type a URL"}</div>
        <div style={{ position: "relative", width: 22, height: 22, display: "grid", placeItems: "center" }}>
          <CoaseMark size={16} />
          {attached && <div style={{ position: "absolute", right: -6, bottom: -4, minWidth: 14, height: 12, borderRadius: 6, background: "#2B4BFF", color: "#fff", fontSize: 8, fontWeight: 700, display: "grid", placeItems: "center", padding: "0 3px" }}>ON</div>}
        </div>
      </div>
      {/* Chrome's own bar while an extension drives the tab */}
      {attached && <div style={abs(0, 80, W, 32, { background: "#F8F9FA", borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", gap: 10, padding: "0 14px", boxSizing: "border-box", fontSize: 12.5, color: "#3C4043", opacity: appear(f, T.open + 2) })}>
        <CoaseMark size={13} />“Coase” started debugging this browser
        <div style={{ marginLeft: "auto", border: `1px solid #DADCE0`, borderRadius: 6, padding: "2px 10px", color: GBLUE, fontWeight: 500 }}>Cancel</div>
      </div>}
      {/* The page */}
      {opened && <div style={{ position: "absolute", left: -X, top: 0, width: FW, height: FH, opacity: appear(f, T.open + 4) }}>
        <div style={abs(X, 112, W, 48, { borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", gap: 28, paddingLeft: 180, boxSizing: "border-box", fontSize: 13, color: C.muted })}>
          <span style={{ fontFamily: "Georgia, serif", fontSize: 19, color: "#7A2E2E", fontStyle: "italic" }}>Bistro Nove</span><span>Menu</span><span>Hours</span><span style={{ color: C.ink, fontWeight: 600 }}>Reservations</span>
        </div>
        {!booked ? <>
          <div style={abs(480, 184, 500, 40, { fontFamily: headFont, fontWeight: 600, fontSize: 30, letterSpacing: "-0.02em", color: C.ink })}>Book a table</div>
          <div style={abs(480, 226, 500, 20, { fontSize: 14, color: C.muted })}>Choose a party size, a date and a time.</div>
          {field(480, "Party", party, T.c1)}
          {field(686, "Date", date, T.c2)}
          <div style={abs(480, 366, 200, 14, { fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: C.muted })}>Time</div>
          {SLOTS.map((t, i) => {
            const on = picked && t === "7:00";
            return <div key={t} style={abs(480 + i * 116, 388, 104, 42, { borderRadius: 10, border: `1.5px solid ${on ? C.ink : C.line}`, background: on ? C.ink : "#fff", color: on ? "#fff" : C.ink, display: "grid", placeItems: "center", fontSize: 14.5, fontWeight: 500, boxSizing: "border-box" })}>{t} PM</div>;
          })}
          <div style={abs(480, 456, 184, 48, { borderRadius: 10, background: "#7A2E2E", color: "#fff", display: "grid", placeItems: "center", fontSize: 15, fontWeight: 600 })}>Reserve</div>
        </> : <div style={{ position: "absolute", inset: 0, opacity: bookedIn, transform: `translateY(${(1 - bookedIn) * 10}px)` }}>
          <div style={abs(480, 196, 44, 44, { borderRadius: 22, background: "#E7F5E0", color: "#2E7D32", display: "grid", placeItems: "center", fontSize: 22, fontWeight: 700 })}>✓</div>
          <div style={abs(480, 258, 600, 40, { fontFamily: headFont, fontWeight: 600, fontSize: 30, letterSpacing: "-0.02em", color: C.ink })}>You're booked.</div>
          <div style={abs(480, 304, 600, 24, { fontSize: 17, color: C.ink })}>Table for 4 · Friday, Dec 18 · 7:00 PM</div>
          <div style={abs(480, 334, 600, 24, { fontSize: 14, color: C.muted })}>We sent the confirmation to your email.</div>
        </div>}
        {scanY !== null && <div style={abs(X, scanY - 44, W, 44, { background: `linear-gradient(to bottom, transparent, ${C.eyes}22)`, borderBottom: `2px solid ${C.eyes}` })} />}
      </div>}
    </div>
  );
}

function Terminal({ f }) {
  const lines = [];
  const tool = (at, name, detail) => f >= at && lines.push(
    <div key={at} style={{ opacity: appear(f, at), marginTop: 12 }}>
      <div><span style={{ color: "#A6E22E" }}>⏺</span> <b style={{ color: "#fff", fontWeight: 600 }}>coase - {name}</b> <span style={{ color: "#8B8D96" }}>(MCP)</span></div>
      {detail && <div style={{ color: "#A9ABB3", paddingLeft: 16 }}>⎿ {detail}</div>}
    </div>,
  );
  if (f >= T.submit) lines.push(<div key="p" style={{ color: "#C9CAD1" }}><span style={{ color: "#8B8D96" }}>&gt;</span> {PROMPT}</div>);
  tool(T.open, "start", f >= T.scan[1] ? "Opened bistronove.com and read the page" : "Opening bistronove.com in Chrome");
  const picks = [f >= T.c1 && "4 people", f >= T.c2 && "Fri, Dec 18", f >= T.c3 && "7:00 PM"].filter(Boolean).join(" · ");
  tool(T.c1 - 14, "act", picks ? `Chose ${picks}` : "Choosing party, date and time");
  tool(T.c4 - 6, "act", f >= T.c4 ? "Clicked Reserve" : "Clicking Reserve");
  tool(T.finish, "finish", "Booking confirmed on the page");
  if (f >= T.reply[0]) lines.push(<div key="r" style={{ marginTop: 14, display: "flex", gap: 8 }}><span style={{ color: "#fff" }}>⏺</span><span style={{ color: "#F3F4F6" }}>{typed(REPLY, f, ...T.reply)}</span></div>);
  const typing = f < T.submit;
  return (
    <div style={abs(28, 120, 440, 540, { background: "#16161B", borderRadius: 12, overflow: "hidden", boxShadow: "0 30px 70px -20px rgba(11,11,15,.55), 0 0 0 1px rgba(255,255,255,.06)" })}>
      <div style={abs(0, 0, 440, 30, { background: "#222228", display: "flex", alignItems: "center", gap: 7, padding: "0 12px", boxSizing: "border-box" })}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 11, height: 11, borderRadius: 6, background: "#45454D" }} />)}
        <div style={{ flex: 1, textAlign: "center", marginRight: 44, fontSize: 12, color: "#8B8D96", fontFamily: "Inter, sans-serif" }}>claude</div>
      </div>
      <div style={abs(18, 44, 404, 400, { fontFamily: mono, fontSize: 12.5, lineHeight: 1.55, color: "#E6E6E9", overflow: "hidden" })}>
        <div style={{ color: "#D97757", marginBottom: 12 }}>✻ Claude Code</div>
        {lines}
      </div>
      <div style={abs(14, 470, 412, 54, { border: "1px solid #3A3A42", borderRadius: 8, fontFamily: mono, fontSize: 12.5, color: "#E6E6E9", padding: "9px 12px", boxSizing: "border-box", lineHeight: 1.45, overflow: "hidden" })}>
        <span style={{ color: "#8B8D96" }}>&gt; </span>{typing ? typed(PROMPT, f, 8, 48) : ""}
        {Math.floor(f / 8) % 2 === 0 && <span style={{ background: "#E6E6E9" }}>&nbsp;</span>}
      </div>
    </div>
  );
}

function Film() {
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 8, FILM - 14, FILM], [0, 1, 1, 0], clamp);
  const [cx, cy] = cursorAt(f);
  const clicks = [T.c1, T.c2, T.c3, T.c4];
  const last = clicks.filter((c) => c <= f).pop();
  const pulse = last !== undefined ? interpolate(f - last, [0, 14], [0, 1], clamp) : 1;
  return (
    <AbsoluteFill style={{ background: "#F3F4F6", fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        <Chrome f={f} />
        {f >= T.moveIn && f < T.finish && <div style={{ position: "absolute", left: cx, top: cy }}>
          {pulse < 1 && <div style={{ position: "absolute", left: -4 - 18 * pulse, top: -4 - 18 * pulse, width: 8 + 36 * pulse, height: 8 + 36 * pulse, borderRadius: "50%", border: `2px solid ${C.hands}`, opacity: 1 - pulse }} />}
          <svg width="22" height="26" viewBox="0 0 22 26" style={{ position: "absolute", left: -3, top: -2 }}><path d="M3 2 L3 21 L8 16.5 L11.5 24 L15 22.5 L11.5 15 L18 15 Z" fill={C.ink} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        </div>}
        <Terminal f={f} />
      </div>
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
