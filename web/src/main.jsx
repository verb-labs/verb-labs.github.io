// The page itself is plain HTML (index.html). This adds the drawn animations and the copy button.
import React from "react";
import { createRoot } from "react-dom/client";
import { Player } from "@remotion/player";
import { PartIcon, CYCLE, BOX } from "./remotion";
import { Film, WIDE, TALL, FILM } from "./film";
import { cheer } from "./face";
import "./page.css";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const quiet = { fps: 30, autoPlay: !still, loop: true, controls: false, clickToPlay: false, doubleClickToFullscreen: false, spaceKeyToPlayOrPause: false, acknowledgeRemotionLicense: true };

const film = createRoot(document.getElementById("film")), phone = matchMedia("(max-width: 640px)");
const drawFilm = () => {
  const { w, h } = phone.matches ? TALL : WIDE;
  film.render(<Player key={w} component={Film} inputProps={{ tall: phone.matches }} durationInFrames={FILM} initialFrame={still ? 360 : 0} compositionWidth={w} compositionHeight={h} style={{ width: "100%", aspectRatio: `${w} / ${h}` }} {...quiet} />);
};
drawFilm();
phone.addEventListener("change", drawFilm);
for (const el of document.querySelectorAll("[data-part]")) createRoot(el).render(
  <Player component={PartIcon} inputProps={{ part: el.dataset.part, onColor: true }} durationInFrames={CYCLE} compositionWidth={BOX} compositionHeight={BOX} style={{ width: "100%", height: "100%" }} {...quiet} />,
);

for (const b of document.querySelectorAll("[data-copy]")) {
  const line = document.getElementById(b.dataset.copy);
  const label = b.textContent;
  b.onclick = async () => {
    try {
      await navigator.clipboard.writeText(line.textContent);
    } catch {
      window.prompt("Copy this text", line.textContent);
      return;
    }
    b.textContent = "Copied";
    cheer();
    setTimeout(() => (b.textContent = label), 1600);
  };
}
