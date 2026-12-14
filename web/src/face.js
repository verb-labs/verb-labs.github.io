// The big logo above the headline, alive: it pops together, blinks, glances around, follows the pointer and gets happy.
// The drawing is the logo itself (public/coase.svg); page.css has the styles.
const face = document.getElementById("face");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (sel) => face.querySelector(sel);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SPRING = "cubic-bezier(.3, 1.5, .5, 1)", SOFT = "cubic-bezier(.3, 0, .2, 1)";
const play = (el, frames, duration, easing = SOFT, more = {}) => el.animate(frames, { duration, easing, ...more }).finished.catch(() => {});

const blink = () => Promise.all([...face.querySelectorAll(".eye")].map((e) =>
  play(e, [{ transform: "scaleY(1)" }, { transform: "scaleY(.08)", offset: 0.45 }, { transform: "scaleY(1)" }], 190)));
const look = (x, y) => { $(".eyes").style.transform = `translate(${x}px, ${y}px)`; };

let happyUntil = 0;
/** Smiling eyes, a wider smile and a little hop. */
export async function cheer() {
  const already = Date.now() < happyUntil;
  happyUntil = Date.now() + 1500;
  if (already) return;
  face.classList.add("happy");
  if (!still) {
    play($(".head-all"), [
      { transform: "none" }, { transform: "translateY(5px) scale(1.06, .93)", offset: 0.16 },
      { transform: "translateY(-30px) scale(.97, 1.04) rotate(-7deg)", offset: 0.45 },
      { transform: "translateY(3px) scale(1.05, .95) rotate(2deg)", offset: 0.76 }, { transform: "none" },
    ], 760);
  }
  while (Date.now() < happyUntil) await wait(happyUntil - Date.now());
  face.classList.remove("happy");
  if (!still) blink();
}

async function idle() {
  const acts = [
    blink,
    async () => { await blink(); await wait(70); await blink(); },
    async () => { look(-13, -2); await wait(850); look(13, -2); await wait(850); blink(); look(0, 0); },
    blink,
    cheer,
  ];
  for (let i = 0; ; i++) {
    await wait(1700 + Math.random() * 1500);
    if (!document.hidden && !face.classList.contains("happy")) await acts[i % acts.length]();
  }
}

if (face) {
  face.addEventListener("pointerenter", cheer);
  face.addEventListener("click", cheer);
  if (!still) {
    const pop = { fill: "backwards" };
    play($(".top"), [{ transform: "rotate(-130deg) scale(.5)", opacity: 0 }, { transform: "none", opacity: 1 }], 720, SPRING, pop);
    play($(".smile"), [{ transform: "rotate(-130deg) scale(.5)", opacity: 0 }, { transform: "none", opacity: 1 }], 720, SPRING, { ...pop, delay: 110 });
    for (const e of face.querySelectorAll(".eye")) play(e, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], 320, SPRING, { ...pop, delay: 640 });
    wait(1150).then(cheer).then(idle);
    let rest;
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const b = face.getBoundingClientRect(), dx = e.clientX - b.x - b.width / 2, dy = e.clientY - b.y - b.height / 2, far = Math.hypot(dx, dy) || 1, pull = Math.min(1, far / 260);
      look((dx / far) * 14 * pull, (dy / far) * 11 * pull);
      clearTimeout(rest);
      rest = setTimeout(() => look(0, 0), 2400);
    }, { passive: true });
  }
}
