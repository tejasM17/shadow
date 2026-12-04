# CRACK PIXEL CRAFT — SHADOW playbook
GM University · Pixel Craft · 4 Dec 2026 · ~6 hours · 50 teams · frontend only

## 1. The event in 10 points
1. Web design challenge: build a **working frontend website**, not a static mock. Figma alone loses the 20% functionality score.
2. **No backend** of any kind. Buttons, links and navigation must all work client-side.
3. AI tools are explicitly allowed for ideas, design and code. Every team will use them, so the advantage is a sharper *concept* and more *polish*.
4. The theme is the problem statement: a **Disaster Ready Simulator**.
5. It runs for **about 6 hours**. Scope it so the core loop works by hour 3 and spend the rest on polish.
6. The rulebook's focus areas are pixel art, theme-based design, colour/composition and originality/presentation, so it is judged by designers as well as coders.
7. Criteria: Creativity 20 · Functionality 20 · Visual 15 · Theme 15 · Technical 15 · Presentation 15. Creativity plus functionality is **40%**.
8. With 50 teams, most will build "fire alarm + quiz + score". **Never show a score or right/wrong.** The PS forbids it, and that is how you stand out.
9. Submit in the format the organisers specify. Have a **live URL + zip of `dist/` + source** ready.
10. Presentation is 15%. Prepare a 90-second demo script (section 6).

## 2. What we build, and why
**SHADOW**: a training simulation where the UI stays calm and ordinary, just like a real building in the first minutes of a fire. The danger is in waiting, obeying, and going back. The Incident Report shows the truth afterwards.
Why it wins: the concept *is* the PS. The silence, the calm authority who is wrong, and the absence of feedback are the design, not bolted-on extras.

## 3. Problem statement → spec traceability (show judges this)
| PS sentence | Where |
|---|---|
| pure frontend, no backend | 01, AGENTS INV |
| 15 s silence, inactivity fails "waited for someone else to lead" | 04 |
| silence deliberate, not a bug | 04 (comment + subtle look-around + chirp) |
| no immediate feedback, ordinary safe UI | 05 action bar, INV-2/3 |
| Incident Report reconstructs delayed decisions, non-graphic | 07 |
| Building Authority / Panicked Colleague misleading, calm tone | 06 ACT2 |
| custom illustrated graphics | 03 3D office, 06 SVG portraits, 07 cross-section |
| live danger meter + visible countdown | 05 |
| smooth transitions and motion | 02, 03 camera rails |
| laptop layout | 02 |
| Calm Mode: ≤3 flashes/s, stops moving content | 02, 03, lib/flash |
| Replay on report | 07 |
| all client-side | architecture |
| labelled training simulation | 02 banner |

## 4. Install the skills (Codex CLI). Run in the project root
Skills CLI = `npx skills` (vercel-labs). For Codex, install into `.agents/skills` (default target).
```bash
# 1. Spec-driven workflow skills (scope/architect/develop/check/test/...)
npx skills@latest add jsmastery-pro/skills

# 2. Three.js + React Three Fiber best practices
npx skills@latest add emalorenzo/three-agent-skills          # r3f-best-practices, three-best-practices
npx skills@latest add CloudAI-X/threejs-skills               # extra three.js recipes (optional)

# 3. shadcn/ui skill + MCP for Codex
npx skills@latest add shadcn-ui/ui --skill shadcn
npx shadcn@latest mcp init --client codex

# 4. UI/UX Pro Max (styles, palettes, font pairings, UX rules)
npx skills@latest add nextlevelbuilder/ui-ux-pro-max-skill
#   alt: npm i -g uipro-cli && uipro init --ai codex

# 5. Anthropic frontend-design (anti-generic aesthetic direction)
npx skills@latest add anthropics/skills --skill frontend-design

# 6. Vercel: React perf, web design/a11y review, view transitions
npx skills@latest add vercel-labs/agent-skills --skill react-best-practices --skill web-design-guidelines --skill react-view-transitions
```
If the CLI prompts for an agent, choose **Codex**. Check with `ls .agents/skills`. All 6 repos were confirmed to exist on 4 Dec 2026.

## 5. Hour-by-hour plan (6 h)
| Time | Spec | Goal |
|---|---|---|
| 0:00–0:20 | setup | unzip context/, install skills, `git init` |
| 0:20–0:50 | 01 | scaffold + tokens |
| 0:50–1:20 | 02 | shell, banner, Calm Mode |
| 1:20–2:00 | 04 | clock + silence (**core first**) |
| 2:00–2:40 | 06 | scenario + dialogue (text-only scene OK) |
| 2:40–3:20 | 07 | report + replay. **Full loop playable = safe submission** |
| 3:20–3:45 | 05 | meter + countdown |
| 3:45–4:45 | 03 | 3D office (fallback: SVG illustrated office if behind) |
| 4:45–5:30 | 08 | audio, polish, QA, deploy |
| 5:30–6:00 | — | rehearse demo, submit |
**Partner split (team of 2):** A = 04→06→07 (logic). B = 01→02→03→05 (visual). Merge at 3:20.

## 6. Codex prompts
```bash
codex "Read context/AGENTS.md and all context files. Implement ONLY context/feature-specs/01-foundation-design-system.md. Use the frontend-design and shadcn skills. Finish by running npm run build and updating context/progress-tracker.md."
```
Repeat for 02…08 and name the extra skill per spec: 03 → r3f-best-practices; 05/07 → ui-ux-pro-max; 08 → web-design-guidelines.
Recovery: `codex "npm run build fails with <error>. Fix without changing behaviour in specs."`

## 7. 90-second judge demo
1. (0–10 s) "Most fire deaths are caused by delay, not flames. This simulator never tells you you're wrong."
2. Click Begin, **say nothing, do nothing for 15 s**. The judges will feel it, then see "You waited for someone else to lead."
3. Replay. Act fast and choose to **obey the calm PA**. Point out that the UI shows zero feedback.
4. Report: point to the Authority row ("Calm and competent is not the same as correct") and the route drawing.
5. Toggle Calm Mode live to show all motion stopping. Close: "Every PS requirement is traceable to a spec." Show table §3.

## 8. Differentiators to mention
Time-only danger meter (so it never leaks feedback) · hidden ledger · Arjun accessibility dilemma · mouse movement ≠ action · tab-away pause · printable report · procedural 3D, no downloaded assets · Calm Mode freezes the WebGL frameloop too.

## 9. Fallbacks
3D slow or late → swap `OfficeScene` for an SVG parallax office (same camera-rail API). Audio blocked → silent works fully. Wi-Fi down → everything is bundled offline.
