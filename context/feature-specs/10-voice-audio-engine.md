Read `context/AGENTS.md` and `../architecture-context.md`.

We're fixing the voice and audio: making the PA Authority, Priya and the ambient sound **actually audible**, reliably, client-side only.

## Root causes to fix (why voice is not heard)
- Browsers block audio until a user gesture, so the AudioContext/Howler must be **unlocked inside the `Begin shift` click handler**.
- `speechSynthesis.getVoices()` is empty on first call; you must wait for the `voiceschanged` event.
- Chrome silently drops `speak()` if called before unlock, or if a previous utterance is stuck, so call `speechSynthesis.cancel()` before each line.
- Audio code ran during SSR in Next.js, so all audio modules must be client-only (`"use client"`, `typeof window` guard).

## What to Install
```bash
npm i howler
npm i -D @types/howler
```
(Web Speech API and Web Audio are built into the browser, so they need no install.)

## Implementation
1. `src/lib/audio/audio-engine.ts` (client-only singleton):
   - `unlock()`: resume the AudioContext, play a 1-sample silent buffer, set `Howler.autoUnlock = true`, prime `speechSynthesis` with an empty utterance. **Call it synchronously in the `Begin shift` onClick.**
   - Ambient sounds are generated with Web Audio: HVAC brown noise, a single detector chirp at 9 s, the PA two-tone chime, and a distant alarm (only if the alarm was raised in the run).
   - Master gain is linked to `soundOn`; ducking lowers ambience to 30% while a voice speaks.
2. `src/lib/audio/voice.ts`:
   - `loadVoices()` returns a Promise that resolves on `voiceschanged` (with a 1.5 s timeout fallback).
   - Voice profiles: **Raghavan (Authority)**: en-IN or en-GB male, rate 0.92, pitch 0.9 (calm and competent). **Priya**: en-IN female, rate 1.12, pitch 1.1 (urgent). **Arjun**: rate 1.0.
   - The PA effect: route through Web Audio is not possible for speechSynthesis, so play the chime first and show the speaker waveform UI.
   - `speak(line, profile)`: `cancel()`, then `speak`; returns a Promise resolved on `onend`. Chrome 15 s bug workaround: chunk long lines by sentence.
   - **Optional pre-recorded fallback**: if `public/voice/*.mp3` exists, play it with Howler instead (more natural, works offline).
3. Sync with the dialogue: the typewriter text and the voice start together; `Enter` skips both; captions are always shown, so the voice is never required.
4. **Sound on/off**: when sound is off, nothing plays, with captions only. Calm Mode does NOT mute the voice (voice is not flashing or motion), but it disables the alarm.
5. Add a dev-only `?audiotest` panel with buttons: Unlock, Chime, Raghavan line, Priya line, list available voices.
6. Never play a sound that differs between right and wrong choices (INV-2).

## Check When Done
- Fresh page in Chrome, Edge and Firefox: after Begin shift, Raghavan's PA line is heard in Act 2.
- The voices list is non-empty in the `?audiotest` panel.
- Mute works instantly; captions always visible.
- No audio code runs on the server; `npm run build` passes.
