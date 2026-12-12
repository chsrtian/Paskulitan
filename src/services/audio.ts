import {trace} from '@/services/trace';
/**
 * Short, bundled sound effects. All sounds are self-made (scripts/cues.py).
 * Mixes with other apps (a party playlist keeps playing) and never runs in the background.
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

const sources = {
  rush:require('../../assets/sounds/rush.wav'),
  clock: require('../../assets/sounds/clock.wav'),
  touch: require('../../assets/sounds/touch.wav'),
  start: require('../../assets/sounds/start.wav'),
  ready: require('../../assets/sounds/ready.wav'),
  urgent: require('../../assets/sounds/urgent.wav'),
  right: require('../../assets/sounds/right.wav'),
  miss: require('../../assets/sounds/miss.wav'),
  pass: require('../../assets/sounds/pass.wav'),
  score: require('../../assets/sounds/score.wav'),
  strike: require('../../assets/sounds/strike.wav'),
  freeze: require('../../assets/sounds/freeze.wav'),
  envelope: require('../../assets/sounds/envelope.wav'),
  ball: require('../../assets/sounds/ball.wav'),
  end: require('../../assets/sounds/end.wav'),
  show: require('../../assets/sounds/show.wav'),
  podium: require('../../assets/sounds/podium.wav'),
  tick: require('../../assets/sounds/tick.wav'),
  pop: require('../../assets/sounds/pop.wav'),
  fanfare: require('../../assets/sounds/fanfare.wav'),
} as const;

export type SoundName = keyof typeof sources;

const players = new Map<SoundName, AudioPlayer>();
let enabled = true;
let active = true;
let volume = 0.8;
export function setVolume(v: number) {
  volume = v;
}
export function audioActive(v: boolean) {
  active = v;
  if (!v) stopAllSounds();
}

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
    // Limit native decoder residency on entry-level devices.
    if (players.size >= 10) {
      const oldest = players.keys().next().value;
      if (oldest) {
        try {
          players.get(oldest)?.remove();
        } catch {}
        players.delete(oldest);
      }
    }
    p = createAudioPlayer(sources[name],{updateInterval:100});
    let playing=false;
    p.addListener('playbackStatusUpdate', status=>{
      if(status.playing && !playing) trace('PKplaying',Date.now(),name,volume);
      playing=status.playing;
    });
    players.set(name, p);
  }
  players.delete(name);
  players.set(name, p);
  return p;
}

export function preloadSounds(names: readonly SoundName[]): void {
  try {
    names.forEach(playerFor);
  } catch {
    // ignore: see configureAudio
  }
}

let sounding: SoundName | undefined;
export function playSound(name: SoundName): void {
  if (!enabled || !active || !volume) return;
  try {
    if (name === 'touch' && sounding && players.get(sounding)?.playing) return;
    if (sounding && sounding !== name) players.get(sounding)?.pause();
    sounding = name;
    const p = playerFor(name);
    p.volume = volume;
    if (p.currentTime > 0 || p.playing) void p.seekTo(0).catch(() => {});
    p.play();
    trace('PKplay',Date.now(),name,volume);
  } catch {
    trace('PKaudioFailed',name)
  }
}

export function stopAllSounds(): void {
  sounding = undefined;
  players.forEach((p) => {
    try {
      p.pause();
    } catch {
      // ignore
    }
  });
}

export function releaseSounds(): void {
  players.forEach((p) => {
    try {
      p.remove();
    } catch {}
  });
  players.clear();
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
  if (!value) stopAllSounds();
}
