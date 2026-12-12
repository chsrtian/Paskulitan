import {begin,options,step,current} from '@/games/night/logic';
import {project} from './project';
it('sends only the chosen public outcome',()=>{
 const s=begin({...options('bayong'),prizes:['secret1','secret2','secret3'],offer:'private'},1);
 const picked=step(s,{type:'pick',i:1},100);
 expect(JSON.stringify(project(picked,'en'))).not.toMatch(/secret|private/);
 const accepted=step(step(picked,{type:'offer',text:'public'},200),{type:'accept'},300);
 expect(project(accepted,'en').winner).toContain('public');
 expect(JSON.stringify(project(accepted,'en'))).not.toContain('secret');
});
it.each(['henyo','charades','gameshow','trivia'] as const)('withholds secrets in %s',kind=>{
 const s={...begin({...options(kind),tracks:['private-file'],ids:['private-ID']},1),phase:'playing' as const};
 const payload=project(s,'en');
 expect(JSON.stringify(payload)).not.toContain('private-');
 if(kind==='gameshow'){
   expect(payload.lines?.every(x=>x==='•••')).toBe(true);
   expect(project({...s,revealed:[1]},'en').lines?.[1]).toContain(current(s)!.answers[1].en)
 }else if(kind==='trivia'){
   expect(payload.correct).toBeUndefined();
   expect(project({...s,phase:'review'},'en').correct).toBe(s.order.indexOf(0))
 }else{
   expect(payload.question).toBeUndefined();
   expect(project({...s,paused:true},'en',true).question).toBeUndefined();
   expect(project(s,'en',true).question).toEqual(current(s)!.text.en)
 }
});