import {contestants} from './contestants';
it.each(['Christian, Parol, Capiz','Christian,Parol,Capiz','  Christian, Parol,, Capiz,','Christian\nParol\nCapiz'])('rotates %s',s=>{
 expect(contestants(s,1).players).toEqual(['Parol','Capiz','Christian']);
});
it('distinguishes player errors',()=>{
 expect(contestants(', ').error).toBe('needPlayer');
 expect(contestants('José, JOSÉ').error).toBe('repeatName');
 expect(contestants('a'.repeat(41)).error).toBe('longName');
 expect(contestants('Niña 三').players).toEqual(['Niña 三']);
});