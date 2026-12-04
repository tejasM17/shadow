# SHADOW — Disaster Ready Simulator

SHADOW is a static, laptop-first disaster readiness simulation. The project uses Vite, React, TypeScript, Tailwind CSS, shadcn/ui, Three.js, Zustand, and Motion.

## Start the development server

```bash
npm install
npm run dev
```

Vite prints the local URL after the server starts.

## Use case diagram

```mermaid
flowchart LR
  employee([Employee])
  system([SHADOW training simulation])
  briefing[Review briefing and accessibility settings]
  shift[Begin shift and experience the office scene]
  act[Make evacuation decisions]
  report[Review incident report and replay]
  employee --> briefing --> shift --> act --> report
  report --> employee
```

## Build the static app

```bash
npm run build
npm run preview
```

The production bundle is written to `dist/`. Project context, architecture, standards, and feature specs live in `context/`.
