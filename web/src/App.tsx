import { useEffect, useState } from "react";
import { Player } from "@remotion/player";
// @ts-expect-error: plain JSX module
import { PartIcon, CYCLE, BOX } from "./remotion";
// @ts-expect-error: plain JSX module
import { Film, FW, FH, FILM } from "./film";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import { HeroHighlight } from "@/components/ui/hero-highlight";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { MovingBorder } from "@/components/ui/moving-border";
import { FlipWords } from "@/components/ui/flip-words";
import { cn } from "@/lib/utils";

const RELEASES = "https://github.com/verb-labs/verb-labs.github.io/releases";
const quiet = { autoPlay: true, loop: true, controls: false, clickToPlay: false, doubleClickToFullscreen: false, spaceKeyToPlayOrPause: false, acknowledgeRemotionLicense: true } as const;

const CoaseMark = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="20 20 160 160" aria-hidden="true"><path d="M100 20 A80 80 0 1 0 180 100 L100 100 Z" fill="#2B4BFF" /><rect x="112" y="20" width="68" height="68" fill="#FF5B3A" /></svg>
);
const VerbLabsMark = () => (
  <svg width="58" height="13" viewBox="0 0 232 52" aria-hidden="true"><rect width="52" height="52" rx="10" fill="#2D3BFF" /><circle cx="86" cy="26" r="26" fill="#FF6B5B" /><path d="M146 6 L168 46 L124 46 Z" fill="#FFB627" stroke="#FFB627" strokeWidth="8" strokeLinejoin="round" /><path d="M180 52 V26 A26 26 0 0 1 232 26 V52 Z" fill="#A6E22E" /></svg>
);

function Part({ part, className, onColor = false }: { part: string; className?: string; onColor?: boolean }) {
  return <div className={className}><Player component={PartIcon} inputProps={{ part, onColor }} durationInFrames={CYCLE} fps={30} compositionWidth={BOX} compositionHeight={BOX} style={{ width: "100%", height: "100%" }} {...quiet} /></div>;
}

// The one line people paste into Claude Code, with a cobalt light running around its border.
function CopyLine({ dark = false }: { dark?: boolean }) {
  const [line, setLine] = useState("Set up Coase for me");
  const [copied, setCopied] = useState(false);
  useEffect(() => setLine(`Set up Coase for me: ${new URL("setup.md", location.href).href}`), []);
  return (
    <div className="relative overflow-hidden rounded-2xl p-[1.5px]">
      <div className="absolute inset-0 rounded-2xl">
        <MovingBorder duration={4200} rx="16" ry="16">
          <div className="h-24 w-24 bg-[radial-gradient(#2D3BFF_40%,transparent_65%)] opacity-90" />
        </MovingBorder>
      </div>
      <div className={cn("relative flex items-stretch overflow-hidden rounded-[15px] border", dark ? "border-white/15 bg-[#16161B]" : "border-neutral-200 bg-white")}>
        <code className={cn("min-w-0 flex-1 overflow-x-auto whitespace-nowrap px-5 py-4 font-mono text-[14px] [scrollbar-width:none]", dark ? "text-neutral-100" : "text-ink")}>{line}</code>
        <button type="button" onClick={async () => { await navigator.clipboard.writeText(line); setCopied(true); setTimeout(() => setCopied(false), 1600); }}
          className={cn("m-1.5 rounded-[11px] px-5 text-[14.5px] font-semibold transition", dark ? "bg-white text-ink hover:bg-neutral-200" : "bg-ink text-white hover:bg-neutral-800")}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const on = () => setScrolled(scrollY > 8); addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on); }, []);
  return (
    <header className={cn("sticky top-0 z-50 border-b bg-white/80 backdrop-blur-xl transition-colors", scrolled ? "border-neutral-200" : "border-transparent")}>
      <div className="mx-auto flex h-16 max-w-6xl items-center px-6">
        <a href="#" className="flex items-center gap-2.5 font-display text-[19px] font-semibold tracking-tight"><CoaseMark />Coase</a>
        <nav className="ml-auto flex items-center gap-7 text-[14.5px] text-neutral-600">
          <a href="#parts" className="hidden hover:text-ink md:block">What it does</a>
          <a href="#setup" className="hidden hover:text-ink md:block">Setup</a>
          <a href="#faq" className="hidden hover:text-ink md:block">FAQ</a>
          <a href="#setup" className="rounded-full bg-ink px-4 py-2 text-[14px] font-semibold text-white hover:bg-neutral-800">Get the beta</a>
        </nav>
      </div>
    </header>
  );
}

const TASKS = ["book the table", "start the return", "wait on hold", "fill in the form", "find the cheapest flight"];

function Hero() {
  return (
    <HeroHighlight containerClassName="h-auto pt-24 pb-10 md:pt-32" className="mx-auto w-full max-w-6xl px-6">
      <div className="flex flex-col items-center text-center">
        <a href={RELEASES} className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-neutral-700 shadow-sm hover:border-neutral-300">
          <span className="h-2 w-2 rounded-[3px] bg-lime" />Beta for Claude Code on Mac<span className="text-neutral-400">→</span>
        </a>
        <h1 className="mt-8 font-display text-[64px] leading-[0.92] font-semibold tracking-[-0.045em] md:text-[132px]">Ask. It's done.</h1>
        <p className="mt-7 max-w-2xl text-[19px] leading-relaxed text-neutral-600 md:text-[22px]">
          Coase lets Claude Code
          <FlipWords words={TASKS} duration={2600} className="px-1.5 font-semibold text-cobalt" />
          <br className="hidden md:block" />
          in your own Chrome and over the phone.
        </p>
        <div className="mt-10 w-full max-w-2xl text-left">
          <CopyLine />
          <p className="mt-3 text-center text-[13.5px] text-neutral-500">Paste this into Claude Code. It sets everything up.</p>
        </div>
      </div>
    </HeroHighlight>
  );
}

function Demo() {
  return (
    <div className="-mt-4 md:-mt-10">
      <ContainerScroll titleComponent={null}>
        <div className="flex h-full w-full items-center justify-center bg-neutral-100">
          <Player component={Film} durationInFrames={FILM} fps={30} compositionWidth={FW} compositionHeight={FH} style={{ width: "100%", aspectRatio: `${FW} / ${FH}` }} {...quiet} />
        </div>
      </ContainerScroll>
    </div>
  );
}

// Each tile is its part's own brand color. Text is white on cobalt and ink on the others (brand kit rule).
const PARTS = [
  { part: "eyes", title: "Eyes", text: "Reads any page, and looks closer at the screen when the text isn't enough.", bg: "bg-cobalt", fg: "text-white", sub: "text-white/85", span: "md:col-span-2" },
  { part: "hands", title: "Hands", text: "Clicks, types and fills in forms, with the sign-ins you already have.", bg: "bg-coral", fg: "text-white", sub: "text-white/85", span: "" },
  { part: "ears", title: "Ears", text: "Hears the other side of a phone call as they speak.", bg: "bg-lime", fg: "text-white", sub: "text-white/85", span: "" },
  { part: "voice", title: "Voice", text: "Speaks on calls and presses keys to get through phone menus.", bg: "bg-marigold", fg: "text-white", sub: "text-white/85", span: "md:col-span-2" },
];

function Parts() {
  return (
    <section id="parts" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
      <p className="text-[13px] font-semibold tracking-[0.08em] text-neutral-500 uppercase">What it does</p>
      <h2 className="mt-3 max-w-3xl font-display text-[40px] leading-[1.02] font-semibold tracking-[-0.03em] md:text-[60px]">Claude Code is the brain. Coase is the body.</h2>
      <BentoGrid className="mt-14 md:auto-rows-[20rem]">
        {PARTS.map((p) => (
          <BentoGridItem key={p.part} className={cn("rounded-3xl border-0 p-7 shadow-none hover:shadow-none", p.bg, p.span)}
            header={<div className="flex flex-1 items-center justify-start"><Part part={p.part} onColor className="h-32 w-32 -ml-3" /></div>}
            title={<span className={cn("font-display text-[28px] font-semibold tracking-tight", p.fg)}>{p.title}</span>}
            description={<span className={cn("text-[16px] leading-relaxed", p.sub)}>{p.text}</span>} />
        ))}
      </BentoGrid>
    </section>
  );
}

const STEPS = [
  { t: "Paste the line into Claude Code.", d: "It installs Coase on your Mac and connects to it. No account, nothing else to install." },
  { t: "Click Load unpacked in Chrome.", d: "Claude Code opens the page and copies the folder for you. Paste it and you're set." },
  { t: "Ask for what you need.", d: "Restart Claude Code and ask. Coase works in its own tab group, so you can watch." },
];

function Setup() {
  return (
    <section id="setup" className="border-y border-neutral-200 bg-neutral-50">
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <p className="text-[13px] font-semibold tracking-[0.08em] text-neutral-500 uppercase">Setup</p>
        <h2 className="mt-3 font-display text-[40px] leading-[1.02] font-semibold tracking-[-0.03em] md:text-[60px]">One paste. One click.</h2>
        <ol className="mt-14 grid gap-10 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={i} className="border-t-[1.5px] border-ink pt-6">
              <span className="font-display text-[44px] leading-none font-semibold tracking-tight">{i + 1}</span>
              <h3 className="mt-5 text-[19px] font-semibold tracking-tight">{s.t}</h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-neutral-600">{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 max-w-2xl"><CopyLine /></div>
      </div>
    </section>
  );
}

const FAQS: [string, React.ReactNode][] = [
  ["What do I need?", "A Mac with an Apple chip, Google Chrome, and Claude Code. Phone calls also need a Google Voice number signed in to the same Chrome."],
  ["Does it work with other AI agents?", "Not yet. During the beta, Coase supports Claude Code only."],
  ["Where does my data go?", "Coase runs on your computer and sends nothing to Verb Labs. When Claude Code reads a page through Coase, that page goes to Anthropic, the same as anything else you share with Claude Code."],
  ["Why isn't it in the Chrome Web Store?", "Not yet. During the beta you add the extension yourself with Load unpacked, and Claude Code walks you through it."],
  ["How do I update or remove it?", <>To update, paste the same line into Claude Code again. To remove it, run <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[13.5px]">claude mcp remove coase</code>, remove Coase on Chrome's extensions page, and delete the <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[13.5px]">~/.coase</code> folder.</>],
  ["What does setup actually do?", <>You can read every step before it runs: <a className="underline underline-offset-4" href="setup.md">the setup steps</a> and <a className="underline underline-offset-4" href="install.sh">the install script</a>.</>],
];

function Faq() {
  return (
    <section id="faq" className="mx-auto grid max-w-6xl gap-12 px-6 py-24 md:grid-cols-[5fr_7fr] md:py-32">
      <div><p className="text-[13px] font-semibold tracking-[0.08em] text-neutral-500 uppercase">FAQ</p>
        <h2 className="mt-3 font-display text-[40px] leading-[1.02] font-semibold tracking-[-0.03em] md:text-[60px]">Questions</h2></div>
      <div className="border-t border-neutral-200">
        {FAQS.map(([q, a]) => (
          <details key={q} className="group border-b border-neutral-200">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
              {q}<span className="text-[22px] font-normal text-neutral-400 transition group-open:rotate-45">+</span>
            </summary>
            <p className="pb-6 text-[15.5px] leading-relaxed text-neutral-600">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-ink text-neutral-300">
      <div className="mx-auto max-w-6xl px-6 pt-24 pb-10">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <h2 className="font-display text-[56px] leading-[0.92] font-semibold tracking-[-0.04em] text-white md:text-[104px]">Ask.<br />It's done.</h2>
          <div className="w-full max-w-xl"><CopyLine dark /></div>
        </div>
        <div className="mt-24 flex flex-wrap items-center justify-between gap-6 border-t border-white/10 pt-6 text-[13.5px] text-neutral-400">
          <a href="https://github.com/verb-labs" className="flex items-center gap-2.5 text-neutral-200"><VerbLabsMark />Coase is made by Verb Labs</a>
          <nav className="flex flex-wrap gap-6">
            <a className="hover:text-white" href="setup.md">Setup steps</a>
            <a className="hover:text-white" href={RELEASES}>Releases</a>
            <a className="hover:text-white" href="https://github.com/verb-labs">GitHub</a>
          </nav>
          <span>© 2026 Verb Labs</span>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Demo />
        <Parts />
        <Setup />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
