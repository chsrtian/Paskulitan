import {MAX_NAME_LENGTH, parseNames} from '../raffle/logic';

export function contestants(input:string, first=0) {
 const names=parseNames(input);
 const players=[...names.slice(first),...names.slice(0,first)];
 const error=!names.length?'needPlayer':input.normalize('NFC').split(/[\n,;]+/).some(s=>Array.from(s.trim().replace(/\s+/g,' ')).length>MAX_NAME_LENGTH)?'longName':
 new Set(names.map(s=>s.toLocaleLowerCase())).size!==names.length?'repeatName':undefined;
 return {players,error} as const;
}
