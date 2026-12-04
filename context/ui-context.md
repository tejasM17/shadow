# UI Context — "Ordinary Dusk"

## Concept
Two visual registers:
1. **The Shift (sim screens):** looks *calm, ordinary, premium, safe*. Warm dusk office, soft amber, glassy neutral UI. It must never look alarming because of the user's choices — only time darkens the world (light shifts from amber to smoky grey-blue as danger rises).
2. **The Report:** stark editorial truth. Paper-white on ink, serif headlines, monospace timestamps, like an official investigation file.

## Tokens (`globals.css`, CSS variables, dark-first)
| Token | Value | Use |
|---|---|---|
| --ink | #0B0D10 | base background |
| --dusk | #1A1714 | panels |
| --amber | #F2A65A | primary, warm office light |
| --ember | #E4572E | danger peak ONLY on meter |
| --smoke | #8A93A6 | secondary text, smoke |
| --paper | #F4EFE6 | report background |
| --signal | #3DDC97 | "Training Simulation" badge, focus rings |
| --line | rgba(255,255,255,.08) | hairlines |
Radius 14px, glass panels `backdrop-blur-xl bg-white/5 border-[--line]`.

## Type
- Display / report headlines: **Instrument Serif** (48–96px)
- UI: **Inter Tight** 14–16px
- Clock, timestamps, codes: **JetBrains Mono** tabular-nums

## Motion
- Default ease `[0.22,1,0.36,1]`, 400–700ms. Phase transitions = cross-fade + 8px blur.
- Camera rails in 3D between acts (1.6 s dolly).
- Identical neutral "acknowledged" pulse for EVERY choice (INV-2).
- **Flash rule:** global cap — no element may change luminance > 3 times per second. Alarm strobe (non-calm) = 1 Hz max.
- **Calm Mode:** `<html data-calm="true">` → `* { animation: none !important; transition: none !important }`, motion `MotionConfig reducedMotion="always"`, R3F `frameloop="demand"` with smoke frozen, no strobe, meter updates in steps (every 1 s, no glow). Also auto-enable if `prefers-reduced-motion`.

## Layout (laptop 1280–1536 wide)
```
┌ TRAINING SIMULATION ─────────── 16:47:12 ── [Calm] [Sound] ┐
│                                                             │
│            3D OFFICE SCENE (full-bleed)          ┌ DANGER ┐ │
│                                                  │ meter  │ │
│        ┌ Dialogue card (glass, bottom-left) ┐    │ vert.  │ │
│        └────────────────────────────────────┘    └────────┘ │
│  [ countdown 02:41 ]      [ Action bar: 3–4 choices ]       │
└─────────────────────────────────────────────────────────────┘
```

## Illustration style
Custom SVG portraits (Mr. Raghavan — calm facilities lead with headset; Priya — colleague; Arjun — wheelchair user), flat geometric, 2 tones + amber rim light. Building cross-section SVG for the report. No stock images, no real logos.

## Inspiration references (study, don't copy)
Linear (restraint), Apple product pages (scroll cinema), Bruno Simon / Active Theory (3D web), "Papers, Please" & "Inside" (ethical weight via quiet UI), The Pudding (data storytelling for report).
