import { assertAttributes, canonicalize, createMarkupSurfaceHostFacet, sameType, sealGraphFragment, textAttribute } from "@hypit/hypit/author-kit";
import type { ComponentPackage, ModuleManifest, StructuredSurfaceHandler, SurfaceResolvedReference, TypeRef } from "@hypit/hypit/author-kit";
import { compositionTypes } from "@hypit/hypit/composition";
import { mediaTypes } from "@hypit/hypit/media";
import type { FontStackRef } from "@hypit/hypit/media";
import type { Timeline } from "@hypit/hypit/timeline";
import { timelineTypes } from "@hypit/hypit/timeline";
import { spatialTypes } from "@hypit/hypit/spatial";
import type { CanvasSpace } from "@hypit/hypit/spatial";
import { temporalTypes } from "@hypit/hypit/temporal";
import type { TemporalWindow } from "@hypit/hypit/temporal";
import { createTemporalWindowProjection, resolveTemporalContext, temporalContextAttributeVocabulary,
  temporalWindowAttributeNames, temporalWindowAttributeVocabulary } from "@hypit/hypit/temporal-markup";
import { renderScene, SCENES } from "./render.js";
import type { SceneFonts, SceneOptions } from "./render.js";

/** MOJO launch film scenes: one surface, `scene` picks the program (opening, playbooks, monitor, boards, chats, cards, parallel, traders). */
const module = { name: "@mojo/launch-scenes", version: "1" } as const;
const optionsType: TypeRef = { module, name: "Options" };
const renderProducer = { module, name: "render" };
export const manifest: ModuleManifest = { format: "hypit.module@1", ...module,
  dependencies: [compositionTypes.visualTrack, mediaTypes.fontStack, timelineTypes.track, spatialTypes.canvas, temporalTypes.window].map(type => ({ module: type.module })),
  types: [{ name: "Options" }], capabilities: [], producers: [
    { name: "render", inputs: [{ name: "options", type: optionsType }, { name: "timeline", type: timelineTypes.track }, { name: "canvas", type: spatialTypes.canvas },
      { name: "window", type: temporalTypes.window }, { name: "font", type: mediaTypes.fontStack }, { name: "body", type: mediaTypes.fontStack },
      { name: "title", type: mediaTypes.fontArtifact }, { name: "mono", type: mediaTypes.fontArtifact }],
      outputs: [{ name: "track", type: compositionTypes.visualTrack }], needs: [] },
  ] };
const inline = <T>(record: { value: { kind: string; value?: unknown } } | undefined): T => {
  if (record?.value.kind !== "inline") throw new Error("Scene inputs must be inline values.");
  return record.value.value as T;
};
const value = (data: unknown) => ({ kind: "inline" as const, value: canonicalize(data) });
const component: ComponentPackage = { producers: [
  { producer: renderProducer, handler: ({ inputs }) => {
    const fonts: SceneFonts = { display: inline<FontStackRef>(inputs.font), body: inline<FontStackRef>(inputs.body),
      title: inline<SceneFonts["title"]>(inputs.title), mono: inline<SceneFonts["mono"]>(inputs.mono) };
    return { outputs: { track: value(renderScene(inline<Timeline>(inputs.timeline), inline<CanvasSpace>(inputs.canvas),
      inline<TemporalWindow>(inputs.window), fonts, inline<SceneOptions>(inputs.options))) }, needs: {} };
  } },
] };

export const decodeSurface: StructuredSurfaceHandler = ({ element, resolveReference }) => {
  assertAttributes(element, ["id", "timeline", "canvas", "scene", "font", "body-font", "title-font", "mono-font", "frame-rate", ...temporalWindowAttributeNames]);
  const id = textAttribute(element, "id"), context = resolveTemporalContext({ element, resolveReference });
  const window = createTemporalWindowProjection({ id: `${id}.window`, subjectId: id, element, ...context, resolveReference });
  const reference = (name: string, type: TypeRef): SurfaceResolvedReference => {
    const raw = element.attributes[name];
    if (typeof raw !== "object" || raw.kind !== "reference") throw new Error(`${name} must be a reference.`);
    const found = resolveReference(raw.path);
    if (found === undefined || !sameType(found.type, type)) throw new Error(`${name} has the wrong Type.`);
    return found;
  };
  const scene = textAttribute(element, "scene") as SceneOptions["scene"];
  if (!SCENES.includes(scene)) throw new Error(`scene must be one of ${SCENES.join(", ")}.`);
  const options: SceneOptions = { id, frameRate: Number(element.attributes["frame-rate"] ?? "60"), scene };
  const records = [...window.records, { id: `${id}.options`, type: optionsType, value: value(options), range: element.range }];
  const inputs = [{ name: "timeline", type: timelineTypes.track }, { name: "canvas", type: spatialTypes.canvas }, { name: "font", type: mediaTypes.fontStack },
    { name: "body", type: mediaTypes.fontStack }, { name: "title", type: mediaTypes.fontArtifact }, { name: "mono", type: mediaTypes.fontArtifact },
    { name: "window", type: temporalTypes.window }, { name: "options", type: optionsType }];
  const bindings: Record<string, SurfaceResolvedReference["ref"]> = { timeline: context.timeline.ref, canvas: reference("canvas", spatialTypes.canvas).ref,
    font: reference("font", mediaTypes.fontStack).ref, body: reference("body-font", mediaTypes.fontStack).ref,
    title: reference("title-font", mediaTypes.fontArtifact).ref, mono: reference("mono-font", mediaTypes.fontArtifact).ref,
    window: window.ref, options: { kind: "record", id: `${id}.options` } };
  const input = (name: string) => ({ kind: "fragment-input" as const, name });
  const fragment = sealGraphFragment({ inputs, operations: [{ id: "render", producer: renderProducer, inputs: { options: input("options"), timeline: input("timeline"),
    canvas: input("canvas"), font: input("font"), body: input("body"), title: input("title"), mono: input("mono"), window: input("window") }, result: { kind: "output", name: "track" } }],
    exports: [{ name: "track", type: compositionTypes.visualTrack, root: { kind: "fragment-operation", operation: "render" } }] });
  return { records, fragments: [...window.fragments, fragment], components: [...window.components,
    { id, fragment: fragment.id, inputs: bindings, outputs: { track: `${id}.track` }, range: element.range }], exports: [`${id}.track`] };
};
const declaration = { name: "scene", tag: "Scene", mode: "structured" as const,
  outputs: [compositionTypes.visualTrack, timelineTypes.track, temporalTypes.window, temporalTypes.instant, temporalTypes.windowSpec, temporalTypes.instantSpec, optionsType],
  vocabulary: { summary: "A MOJO launch film scene (opening, playbooks, monitor, boards, chats, cards, parallel, traders): redrawn web UI, one camera rig, black title cards.", attributes: [
    ...temporalContextAttributeVocabulary, ...temporalWindowAttributeVocabulary,
    ...["id", "canvas", "font", "body-font", "title-font", "mono-font"].map(name => ({ name, kind: "expression" as const, required: true, summary: name })),
    { name: "scene", kind: "literal" as const, required: true, summary: "Which scene program: opening, playbooks, monitor, boards, chats, cards, parallel or traders." },
    { name: "frame-rate", kind: "literal" as const, required: false, summary: "Film clock frame rate; defaults to 60." },
  ], children: [], ports: [{ name: "track", type: compositionTypes.visualTrack, summary: "The complete scene." }],
    example: '<mojo:Scene id="s02" scene="playbooks" timeline={film.timeline} canvas={canvas} font={display} body-font={body} title-font={title-face} mono-font={mono-face} at="14s" for="7.65s" frame-rate="60"/>' } };
export const hypitPackage = { format: "hypit.node-package@1" as const, modules: [{ manifest }], components: [component],
  hostFacets: [createMarkupSurfaceHostFacet({ module, declaration, handler: decodeSurface })] };
export default hypitPackage;
