import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { playSound, type SoundName } from './audio';
import { haptics } from './haptics';
import type { Event } from '@/games/night/logic';
const cues: Record<Event | 'countdown.tick' | 'countdown.urgent' | 'ui.press', SoundName> = {
  'game.start': 'start',
  'round.start': 'ready',
  'answer.correct': 'right',
  'answer.pass': 'pass',
  'answer.incorrect': 'miss',
  'round.complete': 'end',
  'game.pause': 'pass',
  'game.resume': 'ready',
  'winner.reveal': 'podium',
  'score.increase': 'score',
  'show.strike': 'strike',
  'gift.open': 'envelope',
  'dance.freeze': 'freeze',
  'ball.call': 'ball',
  'ui.confirm': 'pop',
  'countdown.tick': 'tick',
  'countdown.urgent': 'urgent',
  'ui.press': 'touch',
};
export function feedback(event: keyof typeof cues, show = false) {
  playSound(show && event === 'game.start' ? 'show' : cues[event]);
  if (['show.strike', 'answer.incorrect', 'dance.freeze'].includes(event)) haptics.warning();
  if (['answer.correct', 'score.increase', 'winner.reveal'].includes(event)) haptics.success();
  if (['ball.call', 'round.start', 'countdown.urgent'].includes(event)) haptics.heavy();
}
const tracks = [
  require('../../assets/sounds/kanto.wav'),
  require('../../assets/sounds/plaza.wav'),
  require('../../assets/sounds/focus.wav'),
];
export function music(index: number, volume: number) {
  let p: AudioPlayer | undefined,
    alive = true;
  void setAudioModeAsync({ interruptionMode: 'doNotMix', shouldPlayInBackground: false })
    .then(() => {
      if (!alive) return;
      p = createAudioPlayer(tracks[index]);
      p.volume = volume * 0.64;
      p.loop = true;
      p.play();
    })
    .catch(() => {});
  return () => {
    alive = false;
    try {
      p?.pause();
      p?.remove();
    } catch {}
    void setAudioModeAsync({ interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});
  };
}
