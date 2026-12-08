import { readFileSync } from "node:fs";
import { sealVisualTrack } from "@hypit/hypit/composition";
import type { VisualElement } from "@hypit/hypit/composition";
import { browserProgram } from "@hypit/hypit/hyperframes";
import type { FontStackRef } from "@hypit/hypit/media";
import type { Timeline } from "@hypit/hypit/timeline";
import type { CanvasSpace } from "@hypit/hypit/spatial";
import { assertTemporalWindowFor } from "@hypit/hypit/temporal";
import type { TemporalWindow } from "@hypit/hypit/temporal";

export const SCENES = ["opening", "playbooks", "monitor", "boards", "chats", "cards", "parallel", "traders"] as const;
export type SceneName = (typeof SCENES)[number];
export type SceneOptions = { id: string; frameRate: number; scene: SceneName };
type FaceRef = FontStackRef["faces"][number];
export type SceneFonts = { display: FontStackRef; body: FontStackRef; title: FaceRef; mono: FaceRef };
const here = (name: string) => readFileSync(new URL(`./${name}`, import.meta.url), "utf8");

/** One frame-addressable browser program per scene: shared shell, camera rig, title system and outro, plus the scene's own UI. */
export function renderScene(timeline: Timeline, canvas: CanvasSpace, window: TemporalWindow, fonts: SceneFonts, options: SceneOptions) {
  assertTemporalWindowFor(window, { subjectId: options.id, space: timeline });
  const name = options.scene;
  const data: Record<string, unknown> = { fps: options.frameRate };
  if (name === "opening" || name === "chats") {
    const candles = (JSON.parse(here("btc-1h.json")) as { candles: number[][] }).candles;
    data.candles = candles.map(c => [c[1]!, c[2]!, c[3]!, c[4]!, c[5]!]);
  }
  // Hidden exact-font probes; the program reads their generated families into --fd / --fb / --ft / --fm.
  const probe = (id: string, order: number, faces: readonly FaceRef[]): VisualElement => ({ id, kind: "text", parent: "scene", order,
    text: "Mojo", fonts: faces, style: [{ name: "font-size", value: "20px" }] });
  const program = browserProgram({ html: here(`${name}.html`), css: here("common.css") + "\n" + here(`${name}.css`),
    data: data as never, setup: here("common.client.js") + "\n" + here(`${name}.client.js`) });
  return sealVisualTrack({ id: options.id, programSpaceId: timeline.id, visualIr: "hypit.visual-ir@1",
    presents: [{ id: options.id, span: window.span, stacking: { order: 0, tieBreak: options.id },
      elements: [{ id: "scene", kind: "program", order: 0, program,
        style: [{ name: "position", value: "absolute" }, { name: "inset", value: 0 },
          { name: "width", value: `${canvas.widthPx}px` }, { name: "height", value: `${canvas.heightPx}px` }] },
        probe("probe-display", 1, fonts.display.faces), probe("probe-body", 2, fonts.body.faces),
        probe("probe-title", 3, [fonts.title]), probe("probe-mono", 4, [fonts.mono])] }] });
}
