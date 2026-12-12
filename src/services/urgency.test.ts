import {countCue} from './countdown';
it.each([60,30,10])('stages a %i second countdown', start=>{
 const cues=Array.from({length:start},(_,i)=>countCue(start-i,start-i+1,false));
 expect(cues.filter(x=>x==='countdown.urgent')).toHaveLength(5);
 expect(cues.slice(-5)).toEqual(Array(5).fill('countdown.final'));
 expect(countCue(9,11,false)).toBe('countdown.urgent');
 for(const s of [12,8]){expect(countCue(s,s+1,true)).toBeUndefined();expect(countCue(s,s,false)).toBeUndefined()}
});