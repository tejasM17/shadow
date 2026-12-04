import { setVoiceDucking } from "./audio";

export type VoiceProfile = "raghavan" | "priya" | "arjun";
type VoiceOptions = { lang: string; rate: number; pitch: number; gender: "male" | "female" };

const profiles: Record<VoiceProfile, VoiceOptions> = {
  raghavan: { lang: "en-IN", rate: 0.92, pitch: 0.9, gender: "male" },
  priya: { lang: "en-IN", rate: 1.12, pitch: 1.1, gender: "female" },
  arjun: { lang: "en-IN", rate: 1, pitch: 1, gender: "male" },
};

let voicesPromise: Promise<SpeechSynthesisVoice[]> | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !window.speechSynthesis) return Promise.resolve([]);
  if (voicesPromise) return voicesPromise;
  voicesPromise = new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const current = synth.getVoices();
    if (current.length) { resolve(current); return; }
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      synth.removeEventListener("voiceschanged", finish);
      resolve(synth.getVoices());
    };
    synth.addEventListener("voiceschanged", finish);
    window.setTimeout(finish, 1500);
  });
  return voicesPromise;
}

function chooseVoice(voices: SpeechSynthesisVoice[], profile: VoiceOptions) {
  const language = voices.filter((voice) => voice.lang.toLowerCase().startsWith(profile.lang.slice(0, 2).toLowerCase()));
  const regional = language.filter((voice) => voice.lang.toLowerCase() === profile.lang.toLowerCase());
  const candidates = regional.length ? regional : language;
  return candidates.find((voice) => voice.name.toLowerCase().includes(profile.gender)) ?? candidates[0] ?? voices[0];
}

export function cancelVoice() {
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  activeUtterance = null;
  setVoiceDucking(false);
}

export async function speak(line: string, profile: VoiceProfile, enabled = true): Promise<void> {
  if (!enabled || typeof window === "undefined" || !window.speechSynthesis) return;
  const synth = window.speechSynthesis;
  const voices = await loadVoices();
  if (typeof window === "undefined") return;
  synth.cancel();
  activeUtterance = null;
  const options = profiles[profile];
  const voice = chooseVoice(voices, options);
  const sentences = line.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [line];
  setVoiceDucking(true);
  try {
    for (const sentence of sentences) {
      await new Promise<void>((resolve) => {
        const utterance = new SpeechSynthesisUtterance(sentence.trim());
        activeUtterance = utterance;
        utterance.rate = options.rate;
        utterance.pitch = options.pitch;
        utterance.lang = options.lang;
        if (voice) utterance.voice = voice;
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        synth.speak(utterance);
      });
    }
  } finally {
    if (activeUtterance) setVoiceDucking(false);
    activeUtterance = null;
  }
}

export function availableVoices() { return loadVoices(); }
