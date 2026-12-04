import type { Phase } from "../sim/machine";
import type { ChoiceRecord } from "../store/sim-store";

let context: AudioContext | null = null;
let master: GainNode | null = null;
let ambience: GainNode | null = null;
let lastPhase: Phase | null = null;
let lastBeat = "";
let lastChoiceCount = 0;
let chirpPlayed = false;
let alarmPlayed = false;
let soundEnabled = true;
let alarmGain: GainNode | null = null;
const persistentSources: OscillatorNode[] = [];

function audioContext() {
  if (context) return context;
  const AudioContextConstructor = window.AudioContext;
  context = new AudioContextConstructor();
  master = context.createGain();
  master.gain.value = soundEnabled ? 0.22 : 0;
  master.connect(context.destination);
  return context;
}

function tone(frequency: number, duration: number, wave: OscillatorType, volume: number, endFrequency = frequency, delay = 0) {
  if (!context || !master) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = wave;
  const startAt = context.currentTime + delay;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), startAt + duration);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain);
  gain.connect(master);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.03);
}

function startHum() {
  if (!context || !master || ambience) return;
  ambience = context.createGain();
  ambience.gain.value = 0.12;
  ambience.connect(master);
  for (const [frequency, volume] of [[54, 0.16], [108, 0.06], [217, 0.025]]) {
    const oscillator = context.createOscillator();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    filter.type = "lowpass";
    filter.frequency.value = 250;
    gain.gain.value = volume;
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(ambience);
    oscillator.start();
    persistentSources.push(oscillator);
  }
}

function startAlarm() {
  if (!context || !master || alarmGain) return;
  const oscillator = context.createOscillator();
  alarmGain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = 520;
  alarmGain.gain.value = 0.025;
  oscillator.connect(alarmGain);
  alarmGain.connect(master);
  oscillator.start();
  persistentSources.push(oscillator);
}

export async function unlockAudio() {
  const audio = audioContext();
  if (audio.state === "suspended") await audio.resume();
  startHum();
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
  if (!context || !master) return;
  master.gain.setTargetAtTime(enabled ? 0.22 : 0, context.currentTime, 0.025);
}

export function syncScenarioAudio(phase: Phase, simTime: number, beatId: string, choices: ChoiceRecord[]) {
  if (!context || context.state !== "running") return;
  if (phase === "SILENCE" && simTime >= 9_000 && !chirpPlayed) {
    chirpPlayed = true;
    tone(1850, 0.13, "sine", 0.1);
    tone(1450, 0.12, "sine", 0.08, 1450, 0.18);
  }
  if (choices.length > lastChoiceCount) {
    tone(720, 0.055, "sine", 0.045);
    if (choices.some((choice) => choice.choiceId === "pull-alarm") && !alarmPlayed) {
      alarmPlayed = true;
      // World alarm remains steady and does not vary by choice correctness.
      startAlarm();
    }
  }
  if (phase !== lastPhase || beatId !== lastBeat) {
    const beatChanged = beatId !== "" && beatId !== lastBeat;
    if (beatChanged && phase === "ACT2" && beatId === "authority") {
      tone(880, 0.18, "sine", 0.055);
      tone(660, 0.22, "sine", 0.05, 660, 0.11);
    }
  }
  if (phase === "REPORT") {
    ambience?.gain.setTargetAtTime(0, context.currentTime, 0.12);
    alarmGain?.gain.setTargetAtTime(0, context.currentTime, 0.12);
  }
  lastPhase = phase;
  lastBeat = beatId;
  lastChoiceCount = choices.length;
}

export function resetAudio() {
  lastPhase = null;
  lastBeat = "";
  lastChoiceCount = 0;
  chirpPlayed = false;
  alarmPlayed = false;
  for (const source of persistentSources.splice(0)) {
    try { source.stop(); } catch { /* Already stopped. */ }
    source.disconnect();
  }
  if (context && ambience) ambience.disconnect();
  if (alarmGain) alarmGain.disconnect();
  ambience = null;
  alarmGain = null;
}
