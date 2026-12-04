Read `../../AGENTS.md` and `context/ui-context.md` before starting.

We're scaffolding the pure-frontend project and the "Ordinary Dusk" design system.

## What to Install
```bash
npm create vite@latest . -- --template react-ts
npm i tailwindcss @tailwindcss/vite zustand motion lucide-react
npm i three @react-three/fiber @react-three/drei @react-three/postprocessing
npm i -D @types/three
npm i @fontsource-variable/inter-tight @fontsource/instrument-serif @fontsource-variable/jetbrains-mono
npx shadcn@latest init
npx shadcn@latest add button dialog switch tooltip progress separator badge
```

## Implementation
1. Configure Tailwind v4 via `@tailwindcss/vite`, path alias `@/` → `../../src`.
2. In `../../src/index.css` define all tokens from ui-context.md as CSS variables and map them into Tailwind `@theme` (`--color-ink`, `--color-amber`, …). Dark-only.
3. Load the three fonts; set `font-sans` = Inter Tight, `font-serif` = Instrument Serif, `font-mono` = JetBrains Mono; `tabular-nums` utility on mono.
4. Add global Calm Mode CSS: `html[data-calm="true"] *{animation:none!important;transition:none!important}`.
5. Create folder layout exactly as architecture-context.md (empty index files OK).
6. Create `../../src/lib/utils.ts` with `cn()`.
7. Create `/styleguide` dev-only view (rendered when `?styleguide`) showing tokens, type scale, buttons, glass panel.

## Check When Done
- `npm run dev` shows the styleguide with correct fonts and colors offline.
- No light-theme defaults visible.
- `npm run build` passes; `../../dist` opens via `npx serve dist` with no network calls.
