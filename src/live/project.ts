import {current,isMusic,type Run} from '@/games/night/logic';
import {translate} from '@/i18n/night';
import type {Language} from '@/i18n';

export type PublicView={
 title?:string; kind?:string; phase?:string; round?:number; deadline?:number;
 question?:string; caption?:string; lines?:string[]; correct?:number; selected?:number;
 scores?:{name:string;score:number;active?:boolean}[]; winner?:string;
 wheel?:{names:string[];from:number;to:number;start:number;duration:number}
};
// Construct from public primitives only. Never spread a Run, Card, Party or Draw here.
export function project(s:Run,lang:Language,showWord=false):PublicView{
 const t=translate(lang),kind=s.kind,side=s.turn%s.names.length;
 const v:PublicView={kind,phase:s.phase,round:s.turn+1};
 if(s.paused)return {kind,phase:'pause',caption:t('pause')};
 const final=s.phase==='final', review=s.phase==='review', play=s.phase==='playing';
 const scores=s.names.map((name,i)=>({name,score:s.scores[i],active:!final&&i===(kind==='gameshow'?s.chosen:side)}));
 if(s.end>0)v.deadline=s.end;
 if(final){
    const top=Math.max(...s.scores);
    v.winner=top>0?scores.filter(x=>x.score===top).map(x=>x.name).join(' · '):t('final');
    if(!isMusic(kind))v.scores=scores.sort((a,b)=>b.score-a.score);
    if(kind==='bayong'){
      delete v.scores;
      v.lines=s.outcomes.map(x=>x.name+' · '+x.gift);
      v.winner=t('results');
    }
    return v;
 }
 if(isMusic(kind)){
    const trip=kind==='trip',left=s.scores.filter(Boolean).length;
    v.question=play?t(trip?'walk':'dance'):s.phase==='freeze'?t(trip?'sit':'freeze'):t('ready');
    if(!s.free)v.caption=t('people')+' · '+left+(trip?'     '+t('chairs')+' · '+(left-1):'');
    if(s.eliminated.length)v.lines=s.eliminated.map(i=>'− '+s.names[i]);
    return v;
 }
 if(kind==='bayong'){
    v.question=s.names[side];
    v.lines=s.slots.map((_,i)=>'Bayong '+(i+1));
    v.selected=s.chosen;
    if(s.presented)v.caption=t('offer')+' · '+s.presented;
    if(review){
      const x=s.outcomes.at(-1);
      if(x)v.winner=(x.accepted?t('offer'):'Bayong '+(x.slot+1))+' · '+x.gift;
    }
    return v;
 }
 v.scores=scores;
 if(!play&&!review){v.caption=t('ready');return v}
 const card=current(s)!;
 if(kind==='gameshow'){
   v.question=card.text[lang];
   v.caption=t('target')+' · '+s.target;
   v.lines=card.answers.map((a,i)=>s.revealed.includes(i)?a[lang]+'   +'+card.points[i]:'•••');
 }else if(kind==='trivia'){
   v.question=card.text[lang];
   v.lines=s.order.map(i=>card.answers[i][lang]);
   if(review){v.correct=s.order.indexOf(0);v.caption=card.why[lang]}
 }else{
   if(kind==='bringme'||(showWord&&play))v.question=card.text[lang];
   v.caption=review?(s.event==='answer.correct'?t('hit'):t('time')):s.names[side];
 }
 return v;
}