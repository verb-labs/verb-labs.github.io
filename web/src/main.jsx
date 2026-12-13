// The page itself is plain HTML (index.html). This adds the drawn animations and the copy button.
import React from "react";
import { createRoot } from "react-dom/client";
import { Player } from "@remotion/player";
import { PartIcon, CYCLE, BOX } from "./remotion";
import { Film, FW, FH, FILM } from "./film";
import "./page.css";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const quiet = { fps: 30, autoPlay: !still, loop: true, controls: false, clickToPlay: false, doubleClickToFullscreen: false, spaceKeyToPlayOrPause: false, acknowledgeRemotionLicense: true };

createRoot(document.getElementById("film")).render(
  <Player component={Film} durationInFrames={FILM} initialFrame={still ? 350 : 0} compositionWidth={FW} compositionHeight={FH} style={{ width: "100%", aspectRatio: `${FW} / ${FH}` }} {...quiet} />,
);
for (const el of document.querySelectorAll("[data-part]")) createRoot(el).render(
  <Player component={PartIcon} inputProps={{ part: el.dataset.part }} durationInFrames={CYCLE} compositionWidth={BOX} compositionHeight={BOX} style={{ width: "100%", height: "100%" }} {...quiet} />,
);

const line = document.getElementById("line"), copy = document.getElementById("copy");
copy.onclick = async () => {
  await navigator.clipboard.writeText(line.textContent);
  copy.textContent = "Copied";
  setTimeout(() => (copy.textContent = "Copy"), 1600);
};
