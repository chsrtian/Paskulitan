/**
 * Short, bundled sound effects. All sounds are self-made (scripts/generate-assets.mjs).
 * Mixes with other apps (a party playlist keeps playing) and never runs in the background.
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

const sources = {
  tick: require('../../assets/sounds/tick.wav'),
  pop: require('../../assets/sounds/pop.wav'),
  fanfare: require('../../assets/sounds/fanfare.wav'),
} as const;

export type SoundName = keyof typeof sources;

const players = new Map<SoundName, AudioPlayer>();
let enabled = true;

export async function configureAudio(): Promise<void> {
  try {
    await setAudioModeAsync({ interruptionMode: 'mixWithOthers', shouldPlayInBackground: false });
  } catch {
    // Audio is optional: the game stays fully playable in silence.
  }
}

function playerFor(name: SoundName): AudioPlayer {
  let p = players.get(name);
  if (!p) {
    p = createAudioPlayer(sources[name]);
    players.set(name, p);
  }
  return p;
}

export function preloadSounds(names: readonly SoundName[]): void {
  try {
    names.forEach(playerFor);
  } catch {
    // ignore: see configureAudio
  }
}

export function playSound(name: SoundName): void {
  if (!enabled) return;
  try {
    const p = playerFor(name);
    void p.seekTo(0);
    p.play();
  } catch {
    // ignore: every sound has a visual equivalent
  }
}

export function stopAllSounds(): void {
  players.forEach((p) => {
    try {
      p.pause();
    } catch {
      // ignore
    }
  });
}

export function releaseSounds(): void {
  players.forEach((p) => p.remove());
  players.clear();
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
  if (!value) stopAllSounds();
}
