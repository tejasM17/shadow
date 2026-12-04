# SHADOW — Disaster Ready Simulator

> "Nobody is coming to tell you what to do."
> A TRAINING SIMULATION about the most dangerous thing in a fire: waiting.

## Why (the insight we build around)
Real evacuation research shows people die less from flames than from **delay**: they wait for confirmation, follow the crowd, obey calm authority, go back for belongings, and use lifts. (Bystander effect, normalcy bias, authority bias, milling.) The problem statement asks us to make the user *feel* this, not read it. So the product is a mirror: the UI behaves like a normal, calm, ordinary office workday — exactly how a real building looks in the first minutes of a fire — and only the Incident Report tells the truth.

## What
A single-page, pure frontend, laptop-first simulation. Scenario: **Tower Meridian, Floor 14, 16:47, Thursday.** A fire starts in the electrical riser on Floor 12. The user is an employee at their desk.

## Core user flow (end to end)
1. **Briefing / Consent** — "TRAINING SIMULATION" card, content note (non-graphic), Calm Mode toggle, Sound toggle, `Begin shift`.
2. **The Silence (0–15 s)** — screen dims into a quiet 3D office at dusk. No prompts. Only a faint HVAC hum, a smoke-detector chirp at ~9 s, a phone glow. A tiny "Take action" affordance exists but is never highlighted. If the user does nothing → outcome `WAITED_FOR_LEADER` → Incident Report.
3. **Act 1 — Notice** — user acts (opens "Look around" action bar). Choices: pull the alarm / message the team chat / keep working / check the corridor.
4. **Act 2 — The Calm Voice** — Building Authority on the PA ("Facilities Control, Mr. Raghavan") calmly says: *"Stay at your desks. It's a contained electrical fault on twelve. Lifts are operational for anyone who must leave."* Panicked colleague Priya then insists "Get the laptop, the client files are on it!" Choice: **obey** vs **personal responsibility**.
5. **Act 3 — The Route** — lift vs stairwell B vs smoke-filled stairwell A; door-check (back of hand) vs open; help Arjun (wheelchair user) to refuge area vs go alone.
6. **Act 4 — Outside** — report at assembly point and tell wardens about Arjun / go home / go back in for the laptop.
7. **Incident Report** — cinematic reconstruction: timeline of every decision with timestamp, delay seconds, what it caused, who it affected, research note. Survival/aid outcome stated in non-graphic language. **Replay** button.

## Features (mapped to problem statement + judging)
| Requirement | Feature | Spec |
|---|---|---|
| Pure frontend | Vite + React static build | 01 |
| Custom illustrated graphics, 3D | R3F low-poly office + hand-made SVG illustrations | 03 |
| 15 s silence that fails | Silence Engine | 04 |
| Live danger meter, visible countdown | HUD driven by clock | 05 |
| Misleading calm authority dialogue | Dialogue system + Authority PA | 06 |
| No immediate feedback, delayed consequences | Hidden Ledger + choice engine | 04/06 |
| Unforgettable final report + Replay | Incident Report | 07 |
| Calm Mode, ≤3 flashes/s, stop motion | Accessibility layer | 02/08 |
| Smooth transitions/motion | motion + R3F camera rails | 02/03 |
| Laptop layout, training label | Layout shell | 02 |

## Out of scope
Backend, login, leaderboards, multiplayer, graphic injury content, mobile-first (must not break on mobile, but laptop is target).

## Judging strategy
- Creativity 20%: the "ordinary UI that lies" concept + the silence + authority-bias mirror.
- Functionality 20%: every button works, deterministic timers, Replay resets everything, keyboard play.
- Visual 15% / Presentation 15%: dusk-amber palette, 3D office, cinematic report.
- Theme 15%: every PS sentence is traceable to a spec (see crack-pixel.md checklist).
- Technical 15%: state machine, hidden ledger, Calm Mode that truly freezes R3F.
