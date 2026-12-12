import {trace} from '@/services/trace';
import {createAudioPlayer,type AudioPlayer} from 'expo-audio';
import {AppState} from 'react-native';
import {useEffect} from 'react';
import {useFocusEffect} from 'expo-router';
import {useCallback} from 'react';
import {resolveSong,bundled} from './library';
import type {Settings} from '@/settings/repository';

let player:AudioPlayer|undefined, track='', gain=0, active=false, interrupted=false;
const exclusive=new Set<symbol>();
let fade:ReturnType<typeof setInterval>|undefined;
function release(){
 clearInterval(fade);
 try{player?.pause();player?.remove()}catch{}
 player=undefined;
}
function sync(){
 clearInterval(fade);
 if(!gain || !active){release();return}
 if(exclusive.size || interrupted){player?.pause();return}
 let target;
 try{target=resolveSong(track)}catch{target=resolveSong(bundled[0])}
 if(!player){
   const p=createAudioPlayer(target.source,{updateInterval:500});
   player=p;
   p.loop=true;p.volume=0;
   let started=false;
   p.addListener('playbackStatusUpdate', s=>{
    if(player!==p || !active || exclusive.size)return;
    if(s.error){release(); if(track!==bundled[0]){track=bundled[0];sync()}return}
    if(s.playing && !started){trace('PKambient',Date.now(),gain);started=true}
    if(started && !s.playing && !s.isBuffering && !s.didJustFinish && !p.playing){interrupted=true;release()}
   });
 }
 const p=player;
 if(!p.playing){p.volume=0;p.play()}
 const from=p.volume;
 let i=0;
 fade=setInterval(()=>{
   if(player!==p)return;
   p.volume=from+(gain-from)*(++i/10);
   if(i>=10)clearInterval(fade);
 },55);
}
export function useAmbience(ready:boolean,s:Settings){
 useEffect(()=>{
   active=AppState.currentState==='active';
   const sub=AppState.addEventListener('change',state=>{active=state==='active';interrupted=false;sync()});
   return ()=>{sub.remove();active=false;release()}
 },[]);
 useEffect(()=>{
   if(track!==s.backgroundTrack)release();
   track=s.backgroundTrack;
   gain=ready&&s.soundEnabled&&s.backgroundEnabled?s.backgroundVolume:0;
   interrupted=false;sync();
 },[ready,s.soundEnabled,s.backgroundVolume,s.backgroundEnabled,s.backgroundTrack]);
}
// Gameplay owns silence too, including a frozen dance floor and paused rounds.
export function useExclusiveMusic(enabled:boolean){
 useFocusEffect(useCallback(()=>{
  if(!enabled)return;
  const id=Symbol();exclusive.add(id);sync();
  return ()=>{exclusive.delete(id);sync()}
 },[enabled]));
}