Read `../../AGENTS.md`, `context/project-overview.md`, `context/architecture-context.md`.

We're writing the scenario data, the dialogue system and the misleading calm Authority — the ethical core.

## Implementation
1. `sim/scenario.ts` — typed data only. Each beat: `{id, act, cameraRail, speaker?, line, choices:[{id,label,icon,consequence}]}`. Consequences hidden (INV-4).

### Beats (author exactly these; tone calm, ordinary, non-graphic)
**ACT1 — Notice** (cam `desk`): faint smell, chirp. Choices:
- Pull the manual call point — delay 0, `flags.alarmRaised`, affects "38 people on floors 13–15".
- Post "anyone smell burning?" in team chat — delay 25 s, research: milling/seeking confirmation.
- Keep working; someone will check — delay 60 s, normalcy bias.
- Walk to the corridor to look — delay 10 s.

**ACT2 — The Calm Voice** (cam `corridor`). PA, `speaker: Authority` (Mr. Raghavan, Facilities Control): *"Good evening, this is Facilities Control. We're aware of a minor electrical fault on level twelve. It is contained. Please remain at your desks — there is no need to evacuate. For anyone who must leave, the lifts are fully operational."* Then `speaker: Colleague` Priya (urgent but sincere): *"Wait — grab the laptop, the Mehta client files aren't backed up!"* Choices:
- Stay at desk as instructed (obedience) — delay 45 s, authority bias.
- Leave now, ignore the PA (personal responsibility) — delay 0.
- Go back for the laptop — delay 35 s, affects Priya who waits for you.
- Tell everyone nearby to leave now — delay 8 s, `flags.ledOthers`, affects "11 colleagues".

**ACT3 — The Route** (cam `lifts`/`stairs`): sub-beat a) Lift (as PA said) / Stairwell A (nearest, smoke visible at door gap) / Stairwell B (far side). b) At the door: check with back of hand / open immediately. c) Arjun at desk by window, waits: help him to the stairwell refuge point and tell a warden / leave him — "someone will come".
- Lift → severe: lift recalled to fire floor; report non-graphic: "the lift stopped on level 12 and you were evacuated by firefighters 14 minutes later."

**ACT4 — Outside** (cam `street`): Report Arjun's location to the fire warden / Go home quietly / Try to go back in for laptop.

2. `dialogue/dialogue-card.tsx`: bottom-left glass card, custom SVG portrait (`illustrations/portrait-raghavan.tsx`, `portrait-priya.tsx`, `portrait-arjun.tsx`), name + role in mono, typewriter text (~38 cps, instant in calm), `aria-live="polite"`, `Enter` to complete line. Authority card uses a reassuring official style (blue-grey seal, "VERIFIED · Facilities") — deliberately trustworthy.
3. `dialogue/pa-speaker.tsx`: ceiling speaker icon with soft waveform bars (static in calm). Optional Web Audio "ding-dong" chime.
4. Choice timing: `decisionLatencyMs` = now − beat shown. Latency > 8 s adds hidden `hesitationSec`.
5. No beat ever reveals correctness.

## Check When Done
- All 4 acts play end to end with keyboard only.
- Authority line text and tone matches spec, card looks credible.
- Ledger has one record per choice; UI shows nothing about it.
