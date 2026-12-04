Read `../../AGENTS.md` then run the `web-design-guidelines` skill as a review pass.

We're finishing: sound design, micro-interactions, QA against the PS, and static deploy.

## Implementation
1. `lib/audio.ts` (Web Audio, generated, no files): HVAC hum, single chirp, PA chime, distant alarm (only if alarm raised in ACT1 — this is world sound, not feedback; it plays at a constant level), soft UI tick. Master gain respects `soundOn`. Audio unlocks on `Begin shift`.
2. Micro-interactions: magnetic hover on primary buttons (off in calm), cursor-follow light on briefing title, custom focus ring.
3. Favicon (custom SVG flame-in-door glyph), `<title>SHADOW — Training Simulation</title>`, meta description, OG image (static SVG→PNG).
4. QA matrix — verify and tick in progress-tracker:
   - [ ] 15 s idle → fail report
   - [ ] no colour/sound/motion differs between right and wrong choices
   - [ ] danger + countdown time-driven only
   - [ ] authority misleading dialogue present, calm tone
   - [ ] Calm Mode: no flash, no motion, R3F paused
   - [ ] no element flashes > 3 Hz (inspect strobe & meter)
   - [ ] Replay works 3 times in a row
   - [ ] Training label on every screen
   - [ ] 1280×720 & 1440×900 no scroll; Chrome + Edge + Firefox
   - [ ] Lighthouse a11y ≥ 95, no console errors, offline after load
5. Deploy static: `npm run build && npx vercel --prod` (or Netlify drop `../../dist`). Also keep `dist.zip` for submission.

## Check When Done
- All QA boxes ticked.
- Live URL + zip ready for judges.
