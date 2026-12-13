// The hero film, drawn in code and looped: Chrome fills the screen, Claude Code floats over it. A request is typed into
// Claude Code, each Coase tool call appears as it runs, and Chrome shows what Coase really shows: the blue "Coase" tab
// group, Chrome's debugging bar, the toolbar icon, and the page being read and filled in.
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";

export const FW = 1280, FH = 780, FILM = 420;

const INK = "#0B0B0F", MUTED = "#6B7280", LINE = "#E5E7EB", COBALT = "#2D3BFF", CORAL = "#FF6B5B";
const GBLUE = "#1A73E8", WINE = "#6E1F2B";
const UI = "Inter, -apple-system, sans-serif", HEAD = '"Familjen Grotesk", Inter, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const glide = Easing.bezier(0.22, 1, 0.36, 1);
const at = (f, a, b, from = 0, to = 1) => interpolate(f, [a, b], [from, to], { ...clamp, easing: glide });
const abs = (x, y, w, h, s = {}) => ({ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", ...s });

const PROMPT = "Book a table for four on Friday at 7 at Bistro Nove.";
const REPLY = "Done. You have a table for 4 at Bistro Nove on Friday, Dec 18 at 7:00 PM. The confirmation is in your email.";

// What happens when (frames at 30 per second).
const T = {
  type: [8, 44], submit: 50, open: 58, page: 64, scan: [70, 100], read: 104,
  party: [108, 132, 136], date: [140, 164, 168], time: [172, 196, 200], reserve: [206, 228, 236],
  booked: 232, check: [238, 260], finish: [264, 272], detach: 276, reply: [282, 334],
};

// The cursor's path: [frame, x, y]. Targets are the centers of the booking card's controls.
const PARTY = [854, 393], DATE = [1086, 393], SEVEN = [969, 481], RESERVE = [970, 559];
const PATH = [
  [0, 1000, 690], [T.read, 1000, 690], [T.party[1] - 6, ...PARTY], [T.date[0], ...PARTY], [T.date[1] - 6, ...DATE],
  [T.time[0], ...DATE], [T.time[1] - 6, ...SEVEN], [T.reserve[0], ...SEVEN], [T.reserve[1] - 6, ...RESERVE], [FILM, ...RESERVE],
];
function cursor(f) {
  for (let i = 0; i < PATH.length - 1; i++) {
    const [a, ax, ay] = PATH[i], [b, bx, by] = PATH[i + 1];
    if (f <= b) { const t = at(f, a, b); return [ax + (bx - ax) * t, ay + (by - ay) * t]; }
  }
  return PATH[PATH.length - 1].slice(1);
}

const CoaseMark = ({ size }) => (
  <svg width={size} height={size} viewBox="20 20 160 160"><path d="M100 20 A80 80 0 1 0 180 100 L100 100 Z" fill="#2B4BFF" /><rect x="112" y="20" width="68" height="68" fill="#FF5B3A" /></svg>
);
const Lights = ({ x, y, gap = 20 }) => (
  <>{["#FF5F57", "#FEBC2E", "#28C840"].map((c, i) => <div key={c} style={abs(x + i * gap, y, 12, 12, { borderRadius: 6, background: c, boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,.18)" })} />)}</>
);
const Icon = ({ d, x, y, size = 18, color = "#474747", w = 1.8 }) => (
  <svg style={abs(x, y, size, size)} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const ICONS = {
  back: "M19 12H5M11 18l-6-6 6-6", fwd: "M5 12h14M13 6l6 6-6 6", reload: "M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7",
  tune: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4", star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.1 9.5l6.1-.9z",
  puzzle: "M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4h2a2 2 0 1 0 0-4H6V6h4z",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01", mail: "M3 6h18v12H3zM3 7l9 6 9-6",
};

// ---------------------------------------------------------------- Chrome
const TOP = 0, STRIP = 44, BAR = 46, INFO = 38;
function Tab({ x, w, title, favicon, active, close = true }) {
  return (
    <div style={abs(x, 8, w, 36, { borderRadius: "10px 10px 0 0", background: active ? "#fff" : "transparent", display: "flex", alignItems: "center", gap: 9, padding: "0 12px", fontFamily: UI, fontSize: 13, color: "#1F1F1F" })}>
      {favicon}
      <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</span>
      {close && <span style={{ color: "#5F6368", fontSize: 15, lineHeight: 1 }}>×</span>}
      {!active && <div style={abs(w - 1, 10, 1, 18, { background: "#B9BCC1" })} />}
    </div>
  );
}

function Chrome({ f }) {
  const opened = f >= T.open, attached = f >= T.open + 2 && f < T.detach;
  const tabIn = at(f, T.open, T.open + 10);
  const infoH = attached ? INFO * at(f, T.open + 2, T.open + 10) : f >= T.detach ? INFO * (1 - at(f, T.detach, T.detach + 10)) : 0;
  const pageTop = STRIP + BAR + infoH;
  const loaded = at(f, T.page, T.page + 12);
  return (
    <div style={abs(0, TOP, FW, FH, { background: "#DEE1E6", overflow: "hidden" })}>
      {/* Tab strip */}
      <Lights x={20} y={17} />
      <Tab x={92} w={232} active={!opened} title="Inbox (3)" favicon={<svg width="16" height="16" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="3" fill="#5B7FD8" /><path d="M3 7l9 6 9-6" stroke="#fff" strokeWidth="2" fill="none" /></svg>} />
      <div style={{ opacity: tabIn, transform: `translateX(${(1 - tabIn) * -12}px)` }}>
        <div style={abs(334, 15, 62, 22, { borderRadius: 7, background: GBLUE, color: "#fff", fontFamily: UI, fontSize: 12.5, fontWeight: 600, display: "grid", placeItems: "center" })}>Coase</div>
        <Tab x={402} w={252} active title={f >= T.booked ? "Reservation confirmed · Bistro Nove" : "Reserve a table · Bistro Nove"}
          favicon={<div style={{ width: 16, height: 16, borderRadius: 4, background: WINE, color: "#F6E7D8", fontFamily: SERIF, fontStyle: "italic", fontSize: 11, display: "grid", placeItems: "center" }}>N</div>} />
        <div style={abs(334, 42, 320, 2.5, { background: GBLUE, borderRadius: 2 })} />
      </div>
      <div style={abs(opened ? 664 : 334, 13, 28, 28, { borderRadius: 14, display: "grid", placeItems: "center", color: "#474747", fontSize: 20, fontFamily: UI })}>+</div>

      {/* Toolbar */}
      <div style={abs(0, STRIP, FW, BAR, { background: "#fff" })}>
        <Icon d={ICONS.back} x={16} y={14} />
        <Icon d={ICONS.fwd} x={50} y={14} color="#BDC1C6" />
        <Icon d={ICONS.reload} x={84} y={14} />
        <div style={abs(118, 6, 1000, 34, { borderRadius: 17, background: "#EEF1F5", display: "flex", alignItems: "center", gap: 10, padding: "0 14px", fontFamily: UI, fontSize: 14 })}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#474747" strokeWidth="1.8" strokeLinecap="round"><path d={ICONS.tune} /></svg>
          {opened ? <span><span style={{ color: "#1F1F1F" }}>bistronove.com</span><span style={{ color: "#6B6F76" }}>/reservations</span></span>
            : <span style={{ color: "#6B6F76" }}>mail.inbox.com</span>}
          <svg style={{ marginLeft: "auto" }} width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#474747" strokeWidth="1.6" strokeLinejoin="round"><path d={ICONS.star} /></svg>
        </div>
        <Icon d={ICONS.puzzle} x={1136} y={14} />
        <div style={abs(1170, 13, 22, 22, { display: "grid", placeItems: "center" })}>
          <CoaseMark size={17} />
          {attached && <div style={abs(10, 12, 16, 11, { borderRadius: 6, background: "#2B4BFF", border: "1.5px solid #fff", boxSizing: "content-box" })} />}
        </div>
        <div style={abs(1206, 11, 26, 26, { borderRadius: 13, background: "#C9D7F2", color: "#3B5BA9", fontFamily: UI, fontSize: 12, fontWeight: 600, display: "grid", placeItems: "center" })}>Y</div>
        <div style={abs(1246, 12, 6, 22, { display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center" })}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 4, height: 4, borderRadius: 2, background: "#474747" }} />)}</div>
      </div>

      {/* Chrome's own bar while an extension drives the browser */}
      <div style={abs(0, STRIP + BAR, FW, infoH, { background: "#fff", borderTop: "1px solid #E3E3E3", borderBottom: "1px solid #E3E3E3", overflow: "hidden" })}>
        <div style={abs(0, 0, FW, INFO, { display: "flex", alignItems: "center", gap: 12, padding: "0 16px", fontFamily: UI, fontSize: 13.5, color: "#1F1F1F" })}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#474747" strokeWidth="1.8" strokeLinecap="round"><path d={ICONS.info} /></svg>
          “Coase” started debugging this browser
          <div style={{ marginLeft: "auto", border: "1px solid #C7C7C7", borderRadius: 16, padding: "3px 14px", color: GBLUE, fontWeight: 500, fontSize: 13 }}>Cancel</div>
        </div>
      </div>

      {/* The page */}
      <div style={abs(0, pageTop, FW, FH - pageTop, { background: opened ? "#FBF8F4" : "#fff", overflow: "hidden" })}>
        {!opened ? <Inbox /> : <div style={{ opacity: loaded }}><Bistro f={f} /></div>}
      </div>
    </div>
  );
}

function Inbox() {
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: UI }}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div key={i} style={abs(560, 30 + i * 56, 640, 44, { display: "flex", alignItems: "center", gap: 14, borderBottom: `1px solid ${LINE}` })}>
          <div style={{ width: 28, height: 28, borderRadius: 14, background: ["#E8EEFC", "#FDECEA", "#EAF6E5", "#FFF4DC"][i % 4] }} />
          <div style={{ width: 120 + (i * 37) % 90, height: 9, borderRadius: 5, background: "#D9DCE1" }} />
          <div style={{ width: 200 + (i * 53) % 140, height: 9, borderRadius: 5, background: "#ECEEF1" }} />
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- The restaurant's booking page
const CARD = { x: 720, y: 110, w: 500 };
function Bistro({ f }) {
  const party = f >= T.party[1] ? "4 people" : "2 people";
  const date = f >= T.date[1] ? "Fri, Dec 18" : "Tonight";
  const picked = f >= T.time[1];
  const booked = f >= T.booked, bookedIn = at(f, T.booked, T.booked + 14);
  const ring = (c) => f >= c && f < c + 16;
  const sel = (x, label, value, c) => (
    <div style={abs(x, 0, 220, 66)}>
      <div style={{ fontSize: 12, fontWeight: 600, color: "#7A6F66", marginBottom: 6 }}>{label}</div>
      <div style={{ height: 46, borderRadius: 10, border: `1.5px solid ${ring(c) ? WINE : "#E2D9CF"}`, boxShadow: ring(c) ? `0 0 0 4px ${WINE}1A` : "none", background: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", fontSize: 15, fontWeight: 500, color: "#221A16" }}>
        {value}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7A6F66" strokeWidth="2.2" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
      </div>
    </div>
  );
  const scanY = f >= T.scan[0] && f <= T.scan[1] ? at(f, ...T.scan, 0, 640) : f >= T.check[0] && f <= T.check[1] ? at(f, ...T.check, 0, 640) : null;
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: UI, color: "#221A16" }}>
      {/* Site header */}
      <div style={abs(0, 0, FW, 64, { borderBottom: "1px solid #EDE5DB", display: "flex", alignItems: "center", padding: "0 40px", gap: 30, fontSize: 14, color: "#5C524B" })}>
        <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 24, color: WINE, marginRight: "auto" }}>Bistro Nove</span>
        <span>Menu</span><span>Private dining</span><span>Gift cards</span>
        <span style={{ background: WINE, color: "#fff", borderRadius: 18, padding: "7px 16px", fontWeight: 600, fontSize: 13 }}>Reserve</span>
      </div>
      {/* Photo-style panel */}
      <div style={abs(40, 96, 640, 540, { borderRadius: 18, overflow: "hidden", background: "radial-gradient(120% 90% at 30% 20%, #F2B36B 0%, #C9643A 32%, #6E1F2B 68%, #2B0E12 100%)" })}>
        <div style={abs(0, 0, 640, 540, { background: "radial-gradient(40% 30% at 70% 35%, rgba(255,226,170,.55), transparent 70%), radial-gradient(30% 22% at 22% 62%, rgba(255,200,120,.35), transparent 70%)" })} />
        <div style={abs(36, 420, 560, 100, { color: "#FFF5EA" })}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 40, lineHeight: 1.05 }}>Seasonal Italian,</div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 40, lineHeight: 1.05, opacity: 0.85 }}>since 1998.</div>
        </div>
      </div>
      {/* Booking card */}
      <div style={abs(CARD.x, 96, CARD.w, 540, { background: "#fff", borderRadius: 18, border: "1px solid #EDE5DB", boxShadow: "0 1px 2px rgba(34,26,22,.04), 0 20px 40px -24px rgba(34,26,22,.25)" })}>
        {!booked ? <div style={abs(24, 26, 452, 500)}>
          <div style={{ fontFamily: HEAD, fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em" }}>Reserve a table</div>
          <div style={{ fontSize: 14, color: "#7A6F66", marginTop: 4 }}>Bistro Nove · 14 Carmine Street</div>
          <div style={abs(0, 96, 452, 66)}>{sel(0, "Party size", party, T.party[1])}{sel(232, "Date", date, T.date[1])}</div>
          <div style={abs(0, 186, 452, 20, { fontSize: 12, fontWeight: 600, color: "#7A6F66" })}>Available times</div>
          {["6:00", "6:30", "7:00", "7:30", "8:00"].map((t, i) => {
            const on = picked && t === "7:00";
            return <div key={t} style={abs(i * 92, 210, 82, 42, { borderRadius: 10, border: `1.5px solid ${on ? WINE : "#E2D9CF"}`, background: on ? WINE : "#fff", color: on ? "#fff" : "#221A16", display: "grid", placeItems: "center", fontSize: 14.5, fontWeight: 600 })}>{t} PM</div>;
          })}
          <div style={abs(0, 284, 452, 50, { borderRadius: 12, background: WINE, color: "#fff", display: "grid", placeItems: "center", fontSize: 15.5, fontWeight: 600, transform: ring(T.reserve[1]) ? "scale(.98)" : "none" })}>Reserve</div>
          <div style={abs(0, 348, 452, 40, { fontSize: 12.5, color: "#8A8079", textAlign: "center" })}>Free cancellation up to 2 hours before your table.</div>
        </div> : <div style={abs(24, 26, 452, 500, { opacity: bookedIn, transform: `translateY(${(1 - bookedIn) * 10}px)` })}>
          <div style={{ width: 52, height: 52, borderRadius: 26, background: "#E8F5E4", display: "grid", placeItems: "center" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </div>
          <div style={{ fontFamily: HEAD, fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 22 }}>You're booked.</div>
          <div style={{ marginTop: 18, border: "1px solid #EDE5DB", borderRadius: 12 }}>
            {[["Party", "4 people"], ["Date", "Friday, Dec 18"], ["Time", "7:00 PM"], ["Confirmation", "BN-4821"]].map(([k, v], i) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", borderTop: i ? "1px solid #F1EBE3" : "none", fontSize: 14.5 }}><span style={{ color: "#7A6F66" }}>{k}</span><span style={{ fontWeight: 600 }}>{v}</span></div>
            ))}
          </div>
          <div style={{ fontSize: 13.5, color: "#7A6F66", marginTop: 16 }}>We sent the details to your email.</div>
        </div>}
      </div>
      {/* The eyes reading the page */}
      {scanY !== null && <div style={abs(0, scanY - 60, FW, 60, { background: `linear-gradient(to bottom, transparent, ${COBALT}1C)`, borderBottom: `2px solid ${COBALT}` })} />}
    </div>
  );
}

// ---------------------------------------------------------------- Claude Code
const TERM = { x: 40, y: 236, w: 500, h: 500 };
function Terminal({ f }) {
  const items = [];
  const spinner = "✶✷✸✹✺✹✸✷"[Math.floor(f / 3) % 8];
  const call = (k, [start, , done], name, args, result) => {
    if (f < start) return;
    const ok = f >= done;
    items.push(
      <div key={k} style={{ marginTop: 10, opacity: at(f, start, start + 6) }}>
        <div><span style={{ color: ok ? "#4EBA65" : "#8B8B93", opacity: ok ? 1 : 0.4 + 0.6 * Math.abs(Math.sin(f / 5)) }}>⏺</span> <span style={{ fontWeight: 700, color: "#F2F2F2" }}>coase - {name}</span> <span style={{ color: "#9A9AA2" }}>(MCP)({args})</span></div>
        {ok && <div style={{ color: "#9A9AA2", paddingLeft: 4 }}>&nbsp;⎿&nbsp; {result}</div>}
      </div>,
    );
  };
  if (f >= T.submit) items.push(<div key="you" style={{ marginTop: 12, color: "#B5B5BC" }}>&gt; {PROMPT}</div>);
  call("start", [T.open, 0, T.read], "start", 'url: "bistronove.com"', "Opened in Chrome and read the page");
  call("party", T.party, "act", 'select: "Party size", "4 people"', "Party size is 4 people");
  call("date", T.date, "act", 'select: "Date", "Fri, Dec 18"', "Date is Fri, Dec 18");
  call("time", T.time, "act", 'click: "7:00 PM"', "7:00 PM selected");
  call("reserve", T.reserve, "act", 'click: "Reserve"', "Page says: You're booked. BN-4821");
  call("finish", [T.finish[0], 0, T.finish[1]], "finish", "", "Closed the tab group");
  if (f >= T.reply[0]) {
    const n = Math.floor(interpolate(f, T.reply, [0, REPLY.length], clamp));
    items.push(<div key="reply" style={{ marginTop: 12, display: "flex", gap: 8 }}><span style={{ color: "#F2F2F2" }}>⏺</span><span style={{ color: "#F2F2F2" }}>{REPLY.slice(0, n)}</span></div>);
  }
  const working = f >= T.submit && f < T.reply[0];
  const typing = f < T.submit;
  const typed = PROMPT.slice(0, Math.floor(interpolate(f, T.type, [0, PROMPT.length], clamp)));
  return (
    <div style={abs(TERM.x, TERM.y, TERM.w, TERM.h, { borderRadius: 12, overflow: "hidden", background: "#121214", boxShadow: "0 40px 80px -24px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.08), 0 0 0 1.5px rgba(0,0,0,.6)" })}>
      <div style={abs(0, 0, TERM.w, 32, { background: "#26262A", borderBottom: "1px solid #000" })}>
        <Lights x={14} y={10} gap={19} />
        <div style={abs(0, 0, TERM.w, 32, { display: "grid", placeItems: "center", fontFamily: UI, fontSize: 12.5, color: "#A1A1A8", fontWeight: 500 })}>claude</div>
      </div>
      <div style={abs(16, 44, TERM.w - 32, 330, { fontFamily: MONO, fontSize: 13, lineHeight: 1.5, color: "#E6E6EA", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end" })}>
        <div>
          <div style={{ border: "1px solid #D97757", borderRadius: 6, padding: "8px 12px" }}>
            <div><span style={{ color: "#D97757" }}>✻</span> Welcome to <b>Claude Code</b>!</div>
            <div style={{ color: "#8B8B93", marginTop: 2 }}>&nbsp;&nbsp;cwd: ~</div>
          </div>
          {items}
        </div>
      </div>
      <div style={abs(16, 384, TERM.w - 32, 20, { fontFamily: MONO, fontSize: 13, color: "#D97757" })}>{working ? <>{spinner} Booking… <span style={{ color: "#8B8B93" }}>(esc to interrupt)</span></> : null}</div>
      <div style={abs(16, 412, TERM.w - 32, 46, { border: "1px solid #4A4A52", borderRadius: 8, fontFamily: MONO, fontSize: 13, color: "#F2F2F2", padding: "0 12px", display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap", overflow: "hidden" })}>
        <span style={{ color: "#8B8B93" }}>&gt;</span><span>{typing ? typed : ""}</span>
        {Math.floor(f / 9) % 2 === 0 && <span style={{ width: 8, height: 16, background: "#F2F2F2", marginLeft: -6 }} />}
      </div>
      <div style={abs(18, 466, TERM.w - 36, 18, { fontFamily: MONO, fontSize: 11.5, color: "#6E6E76" })}>? for shortcuts</div>
    </div>
  );
}

// ---------------------------------------------------------------- The film
export function Film() {
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 6, FILM - 16, FILM], [0, 1, 1, 0], clamp);
  const [cx, cy] = cursor(f);
  const clicks = [T.party[1], T.date[1], T.time[1], T.reserve[1]];
  const last = clicks.filter((c) => c <= f).pop();
  const pulse = last !== undefined ? interpolate(f - last, [0, 16], [0, 1], clamp) : 1;
  const shown = f >= T.read && f < T.check[0];
  return (
    <AbsoluteFill style={{ background: "#DEE1E6", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        <Chrome f={f} />
        {shown && <div style={{ position: "absolute", left: cx, top: cy }}>
          {pulse < 1 && <div style={abs(-5 - 20 * pulse, -5 - 20 * pulse, 10 + 40 * pulse, 10 + 40 * pulse, { borderRadius: "50%", border: `2.5px solid ${CORAL}`, opacity: 1 - pulse })} />}
          <svg width="24" height="28" viewBox="0 0 22 26" style={abs(-3, -2, 24, 28)}><path d="M3 2 L3 21 L8 16.5 L11.5 24 L15 22.5 L11.5 15 L18 15 Z" fill={INK} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        </div>}
        <Terminal f={f} />
      </div>
    </AbsoluteFill>
  );
}
