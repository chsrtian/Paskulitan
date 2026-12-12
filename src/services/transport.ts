import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import {trace} from './trace';
import { resolveSong } from './library';

// One native decoder. A host freeze retains its position. Leaving releases it.
let player: AudioPlayer | undefined,
  source = '',
  generation = 0;
let listening = false,
  started = false;
let subscription: { remove: () => void } | undefined;
let timeout: ReturnType<typeof setTimeout> | undefined;
export function silence(release = false) {
  subscription?.remove();
  subscription = undefined;
  generation++;
  listening = false;
  started = false;
  clearTimeout(timeout);
  try {
    if(player)trace('PKmusicPause',Date.now());
    player?.pause();
  } catch {}
  if (release) {
    try {
      player?.remove();
    } catch {}
    player = undefined;
    source = '';
    void setAudioModeAsync({ interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});
  }
}
export async function playTrack(id: string, gain: number, onStop: (error: boolean) => void) {
  silence();
  const token = generation;
  const stop = (error: boolean) => {
    if (token !== generation) return;
    silence(true);
    onStop(error);
  };
  try {
    if (!player || source !== id) {
      player?.remove();
      player = undefined;
      await setAudioModeAsync({ interruptionMode: 'doNotMix', shouldPlayInBackground: false });
      if (token !== generation) return;
      player = createAudioPlayer(resolveSong(id).source, { updateInterval: 200 });
      source = id;
      player.loop = true;
    }
    const p = player;
    subscription = p.addListener('playbackStatusUpdate', (s) => {
      if (token !== generation) return;
      if (s.error) {
        stop(true);
        return;
      }
      if (s.playing) {
        if(!started)trace('PKmusicPlaying',Date.now(),p.volume);
        started = true;
        clearTimeout(timeout);
      } else if (started && listening && !s.isBuffering && !s.didJustFinish) stop(false);
    });
    p.volume = gain * 0.78;
    listening = true;
    timeout = setTimeout(() => stop(true), 9000);
    p.play();
  } catch {
    stop(true);
  }
}
