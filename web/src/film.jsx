// The demo, drawn in code and looped: Claude Code on the left, Chrome on the right, both simplified so they read at a
// glance. A request is typed, each step appears with the part of Coase that did it (eyes or hands), and Chrome shows it
// happen. `tall` is the phone version: the same two windows, stacked.
import React from "react";
import { Hand } from "lucide-react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";

export const FILM = 420;
export const WIDE = { w: 1280, h: 760 }, TALL = { w: 600, h: 1196 };

const INK = "#0F1720", MUTED = "#6A7683", LINE = "#E4EAF0", GREEN = "#17402F", BLUE = "#2D3BFF", CORAL = "#FF6B5B";
const UI = "Inter, -apple-system, sans-serif", SERIF = 'Georgia, "Times New Roman", serif';
const SHADOW = "0 0 0 1px rgba(38,78,120,.07), 0 2px 6px rgba(38,78,120,.05), 0 22px 44px -18px rgba(38,78,120,.26)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const glide = Easing.bezier(0.22, 1, 0.36, 1);
const at = (f, a, b, from = 0, to = 1) => interpolate(f, [a, b], [from, to], { ...clamp, easing: glide });
const abs = (x, y, w, h, s = {}) => ({ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", ...s });

const PROMPT = "Book a table for four on Friday at 7 at Bistro Nove.";
const REPLY = "Done. Your table for 4 is Friday, Dec 18 at 7:00 PM. The confirmation is in your email.";

// What happens when (frames at 30 per second).
const T = { type: [10, 46], send: 52, open: 62, scan: [72, 102], party: 134, date: 166, time: 198, reserve: 230, booked: 236, check: [242, 264], reply: 284 };
const STEPS = [
  ["eyes", T.open, "Opened Bistro Nove"],
  ["hands", T.party, "Set the party to 4"],
  ["hands", T.date, "Picked Friday, Dec 18"],
  ["hands", T.time, "Picked 7:00 PM"],
  ["hands", T.reserve, "Pressed Reserve"],
  ["eyes", T.check[1], "Saw the confirmation"],
];

/** A part's icon: the eyes blink and the hand waves once as its step lands. */
function Part({ part, t, size = 28 }) {
  const live = t >= 4 && t < 26, p = (t - 4) / 22;
  const pop = at(t, 0, 10, 0.5, 1);
  const eye = live ? 1 - 0.85 * Math.abs(Math.sin(p * Math.PI * 2)) : 1;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none", transform: `scale(${pop})` }}>
      {part === "eyes" ? <>
        <rect x="2" y="2" width="36" height="36" rx="9" fill={BLUE} />
        {[12, 23].map((x) => <rect key={x} x={x} y={20 - 7 * eye} width="5" height={14 * eye} rx="2.5" fill="#fff" />)}
      </> : <>
        <circle cx="20" cy="20" r="18" fill={CORAL} />
        <g transform={`rotate(${live ? Math.sin(p * Math.PI * 4) * -13 : 0} 20 31)`}><Hand x={9} y={9} width={22} height={22} color="#fff" strokeWidth={2.2} /></g>
      </>}
    </svg>
  );
}

function Claude({ f, w, h, tall }) {
  const typed = PROMPT.slice(0, Math.floor(interpolate(f, T.type, [0, PROMPT.length], clamp)));
  const sent = f >= T.send;
  const caret = <span style={{ display: "inline-block", width: 2, height: 20, marginLeft: 2, verticalAlign: -4, background: INK, opacity: Math.floor(f / 9) % 2 ? 0 : 1 }} />;
  const inn = sent ? at(f, T.send, T.send + 12) : 0;
  const words = REPLY.split(" "), n = Math.floor(interpolate(f, [T.reply, T.reply + 34], [0, words.length], clamp));
  const working = sent && f < T.reply;
  return (
    <div style={{ position: "absolute", inset: 0, width: w, height: h, borderRadius: 20, background: "#fff", boxShadow: SHADOW, overflow: "hidden", fontFamily: UI, color: INK }}>
      <div style={abs(0, 0, w, 60, { display: "flex", alignItems: "center", gap: 10, padding: "0 24px", fontSize: 17, fontWeight: 600, letterSpacing: "-0.01em" })}>
        <svg width="20" height="20" viewBox="-10 -10 20 20">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1="0" y1="-2.5" x2="0" y2="-9" transform={`rotate(${i * 45 + (working ? f * 3 : 0)})`} stroke="#D97757" strokeWidth="2.4" strokeLinecap="round" />)}</svg>
        Claude Code
      </div>
      <div style={abs(24, 72, w - 48, h - 72)}>
        {(sent || tall) && <div style={{ marginLeft: "auto", width: "fit-content", maxWidth: "88%", minHeight: 50, padding: "12px 18px", borderRadius: "20px 20px 6px 20px", background: "#EAF4FE", fontSize: 18, lineHeight: 1.42, opacity: tall ? 1 : inn, transform: tall ? "none" : `translateY(${(1 - inn) * 14}px)` }}>{tall && !sent ? <>{typed}{caret}</> : PROMPT}</div>}
        <div style={{ marginTop: 22 }}>
          {STEPS.map(([part, start, text]) => f >= start && (
            <div key={text} style={{ display: "flex", alignItems: "center", gap: 13, height: tall ? 42 : 44, fontSize: 17.5, opacity: at(f, start, start + 8) }}>
              <Part part={part} t={f - start} /><span>{text}</span>
            </div>
          ))}
        </div>
        {f >= T.reply && <div style={{ marginTop: 18, fontSize: 18, lineHeight: 1.5 }}>{words.slice(0, n).join(" ")}</div>}
      </div>
      {!tall && <div style={abs(18, h - 74, w - 36, 56, { borderRadius: 28, border: `1.5px solid ${LINE}`, display: "flex", alignItems: "center", padding: "0 8px 0 20px", fontSize: 16.5, overflow: "hidden", background: "#fff" })}>
        <div style={{ flex: 1, minWidth: 0, overflow: "hidden", display: "flex", justifyContent: !sent && typed.length > 34 ? "flex-end" : "flex-start", whiteSpace: "nowrap" }}>
          <span style={{ color: sent || !typed ? "#9AA5B1" : INK }}>{sent || !typed ? "Ask for something" : typed}{!sent && typed && caret}</span>
        </div>
        <div style={{ flex: "none", width: 38, height: 38, marginLeft: 12, borderRadius: 19, background: !sent && typed ? INK : "#DCE4EC", display: "grid", placeItems: "center" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
        </div>
      </div>}
    </div>
  );
}

// ---------------------------------------------------------------- Chrome, and the restaurant's booking page
const PAGE = 100; // where the page starts, under the tabs and the address
const layout = (w) => { const cw = Math.min(580, w - 72); return { cw, x: (w - cw) / 2, half: (cw - 16) / 2 }; };

function Browser({ f, w, h }) {
  const opened = f >= T.open, booked = f >= T.booked;
  const { cw, x, half } = layout(w);
  const hit = (c) => f >= c && f < c + 16;
  const box = (c) => ({ borderRadius: 14, border: `1.5px solid ${hit(c) ? GREEN : LINE}`, boxShadow: hit(c) ? `0 0 0 5px ${GREEN}14` : "none" });
  const field = (left, label, value, c) => (
    <div style={abs(left, 136, half, 84)}>
      <div style={{ height: 26, fontSize: 15, color: MUTED }}>{label}</div>
      <div style={{ height: 56, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", fontSize: 18, fontWeight: 500, background: "#fff", ...box(c) }}>
        {value}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
      </div>
    </div>
  );
  const scan = [T.scan, T.check].find(([a, b]) => f >= a && f <= b);
  const scanY = scan && interpolate(f, scan, [0, h - PAGE + 90], clamp);
  const chip = (cw - 4 * 10) / 5, ok = at(f, T.booked, T.booked + 14);
  return (
    <div style={{ position: "absolute", inset: 0, width: w, height: h, borderRadius: 20, background: "#fff", boxShadow: SHADOW, overflow: "hidden", fontFamily: UI, color: INK }}>
      {/* Tabs and address */}
      <div style={abs(0, 0, w, 48, { background: "#EDF3F9" })}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c, i) => <div key={c} style={abs(20 + i * 21, 18, 12, 12, { borderRadius: 6, background: c })} />)}
        <div style={{ opacity: at(f, T.open, T.open + 8) }}>
          <div style={abs(100, 12, 64, 25, { borderRadius: 8, background: "#1A73E8", color: "#fff", fontSize: 13.5, fontWeight: 600, display: "grid", placeItems: "center" })}>Coase</div>
          <div style={abs(174, 9, 216, 39, { borderRadius: "12px 12px 0 0", background: "#fff", display: "flex", alignItems: "center", padding: "0 18px", fontSize: 15, whiteSpace: "nowrap" })}>{booked ? "You're booked" : "Reserve a table"}</div>
        </div>
      </div>
      <div style={abs(0, 48, w, 52, { display: "flex", alignItems: "center", padding: "0 16px", borderBottom: `1px solid ${LINE}` })}>
        <div style={{ flex: 1, height: 36, borderRadius: 18, background: "#F2F6FA", display: "grid", placeItems: "center", fontSize: 15.5, color: opened ? INK : "#9AA5B1" }}>{opened ? "bistronove.com" : "Search or type a URL"}</div>
      </div>
      {/* The page */}
      {opened && <div style={abs(0, PAGE, w, h - PAGE, { overflow: "hidden", opacity: at(f, T.open + 2, T.open + 14) })}>
        <div style={abs(x, 24, cw, 34, { fontFamily: SERIF, fontStyle: "italic", fontSize: 26, color: GREEN })}>Bistro Nove</div>
        {!booked ? <div style={abs(x, 0, cw, h - PAGE)}>
          <div style={abs(0, 74, cw, 46, { fontSize: 34, fontWeight: 600, letterSpacing: "-0.03em" })}>Reserve a table</div>
          {field(0, "Party", f >= T.party ? "4 people" : "2 people", T.party)}
          {field(half + 16, "Date", f >= T.date ? "Fri, Dec 18" : "Tonight", T.date)}
          <div style={abs(0, 244, cw, 26, { fontSize: 15, color: MUTED })}>Time</div>
          {["6:00", "6:30", "7:00", "7:30", "8:00"].map((t, i) => {
            const on = t === "7:00" && f >= T.time;
            return <div key={t} style={abs(i * (chip + 10), 270, chip, 56, { display: "grid", placeItems: "center", fontSize: 18, fontWeight: 500, ...box(t === "7:00" ? T.time : 1e6), background: on ? GREEN : "#fff", borderColor: on ? GREEN : LINE, color: on ? "#fff" : INK })}>{t}</div>;
          })}
          <div style={abs(0, 362, cw, 62, { borderRadius: 16, background: GREEN, color: "#fff", display: "grid", placeItems: "center", fontSize: 19, fontWeight: 600, transform: hit(T.reserve) ? "scale(.98)" : "none" })}>Reserve</div>
          <div style={abs(0, 442, cw, 24, { fontSize: 15, color: MUTED, textAlign: "center" })}>Free to cancel up to 2 hours before.</div>
        </div> : <div style={abs(x, 0, cw, h - PAGE, { opacity: ok, transform: `translateY(${(1 - ok) * 12}px)` })}>
          <div style={abs(0, 92, 60, 60, { borderRadius: 30, background: "#DDF3A6", display: "grid", placeItems: "center", transform: `scale(${at(f, T.booked, T.booked + 16, 0.6, 1)})` })}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={GREEN} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="22" strokeDashoffset={at(f, T.booked + 6, T.booked + 20, 22, 0)} /></svg>
          </div>
          <div style={abs(0, 172, cw, 48, { fontSize: 38, fontWeight: 600, letterSpacing: "-0.03em" })}>You're booked.</div>
          <div style={abs(0, 242, cw, 220)}>
            {[["Party", "4 people"], ["Date", "Friday, Dec 18"], ["Time", "7:00 PM"]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 60, borderTop: `1px solid ${LINE}`, fontSize: 18 }}><span style={{ color: MUTED }}>{k}</span><span style={{ fontWeight: 500 }}>{v}</span></div>
            ))}
          </div>
        </div>}
        {/* The eyes reading the page */}
        {scan && <div style={abs(0, scanY - 110, w, 110, { background: `linear-gradient(to bottom, ${BLUE}00, ${BLUE}1F)` })} />}
      </div>}
    </div>
  );
}

/** The pointer, inside the browser window: [frame, x, y], resting on each control as it is used. */
function Pointer({ f, w, h }) {
  const { cw, x, half } = layout(w);
  const stops = [[T.party, x + half * .62, PAGE + 190], [T.date, x + half * 1.62 + 16, PAGE + 190], [T.time, x + cw / 2 + 4, PAGE + 302], [T.reserve, x + cw / 2 + 30, PAGE + 396]];
  let [px, py] = [w * .8, h * .9];
  for (const [c, tx, ty] of stops) { const t = at(f, c - 26, c - 4); px += (tx - px) * t; py += (ty - py) * t; }
  const last = stops.map(([c]) => c).filter((c) => c <= f).pop();
  const pulse = last === undefined ? 1 : interpolate(f - last, [0, 16], [0, 1], clamp);
  const show = at(f, T.scan[1], T.scan[1] + 8) * (1 - at(f, T.booked + 2, T.booked + 12));
  return (
    <div style={{ position: "absolute", left: px, top: py, opacity: show }}>
      {pulse < 1 && <div style={abs(-6 - 24 * pulse, -6 - 24 * pulse, 12 + 48 * pulse, 12 + 48 * pulse, { borderRadius: "50%", background: CORAL, opacity: .35 * (1 - pulse) })} />}
      <svg width="32" height="36" viewBox="0 0 22 26" style={abs(-4, -3, 32, 36, { filter: "drop-shadow(0 2px 3px rgba(15,23,32,.25))" })}><path d="M3 2 L3 21 L8 16.5 L11.5 24 L15 22.5 L11.5 15 L18 15 Z" fill={INK} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
    </div>
  );
}

export function Film({ tall = false }) {
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 8, FILM - 14, FILM], [0, 1, 1, 0], clamp);
  const [a, b] = tall
    ? [{ x: 24, y: 16, w: 552, h: 530 }, { x: 24, y: 570, w: 552, h: 586 }]
    : [{ x: 36, y: 40, w: 430, h: 640 }, { x: 494, y: 40, w: 750, h: 640 }];
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <div style={abs(a.x, a.y, a.w, a.h)}><Claude f={f} w={a.w} h={a.h} tall={tall} /></div>
      <div style={abs(b.x, b.y, b.w, b.h)}><Browser f={f} w={b.w} h={b.h} /><Pointer f={f} w={b.w} h={b.h} /></div>
    </AbsoluteFill>
  );
}
