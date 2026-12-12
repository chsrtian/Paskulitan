import Svg,{G,Path,Rect,Circle,Ellipse} from 'react-native-svg';
import type {GameId} from '@/engine/session';
const ink='#151F39',milk='#FFF2CF',gold='#FFBF36',ruby='#E63936',mint='#40CF98';
function Spark({x,y}:{x:number;y:number}){return <Path transform={`translate(${x} ${y})`} fill={milk} strokeWidth={1.4} d="M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z"/>}
function Package(){return <>
<Path fill={ruby} d="M16 29H48V53H16Z M14 22H50V32H14Z"/>
<Path fill={gold} d="M28 22H36V53H28Z M32 22C8 23 18 1 32 22C44 1 58 23 32 22Z"/>
</>}
function Question(){return <Path fill="none" stroke={ink} strokeWidth={5} d="M25 24C25 15 41 15 39 25C38 30 32 29 32 34M32 41v.1"/>}
function Art({id}:{id:GameId}){
switch(id){
case 'henyo':return <><G rotation={-9} origin="32,32"><Rect x={12} y={12} width={40} height={36} rx={7} fill={milk}/><Question/></G><Path fill={ruby} d="M9 42Q32 48 55 38V48Q32 58 9 51Z"/><Spark x={50} y={14}/></>
case 'trip':return <><Path fill={ruby} d="M14 33L12 18Q12 11 19 11H34Q41 11 41 18V33Z"/><Path fill={gold} d="M17 38V54H23L25 39H42L44 54H50V37Z"/><Rect x={11} y={31} width={41} height={10} rx={4} fill={milk}/><Path fill={gold} d="M49 25V9L57 12V17L52 16V26C52 34 39 32 43 26Q45 23 49 25Z"/><Spark x={26} y={21}/></>
case 'gameshow':return <><Rect x={8} y={15} width={48} height={30} rx={6} fill={ink}/>{[15,26,37,48].map(x=><Circle key={x} cx={x} cy={21} r={2} stroke="none" fill={gold}/>)}<Path stroke={milk} d="M15 29H28M36 29H49M15 36H28M36 36H49"/><Path fill={ruby} d="M12 43H32V54H12Z"/><Path fill={mint} d="M32 43H52V54H32Z"/><Spark x={32} y={12}/></>
case 'stopdance':return <><Path fill={mint} d="M6 50L17 37H47L58 50Z"/><Path fill={gold} d="M20 36V16L49 9V36C49 46 30 46 34 36Q36 31 43 32V22L26 26V41C26 51 8 51 11 41Q13 36 20 36Z"/><Spark x={13} y={20}/><Spark x={52} y={50}/></>
case 'bringme':return <><Package/><Circle cx={41} cy={31} r={12} fill={mint}/><Path strokeWidth={5} d="M50 40L56 47"/><Spark x={41} y={31}/></>
case 'bayong':return <><Package/><Path fill="none" stroke={milk} d="M19 30C19 2 45 2 45 30"/><Path fill={gold} d="M8 28H56L49 53H15Z"/><Path stroke="#984520" strokeWidth={2} d="M13 35H51M15 43H49M19 29L24 51M30 29L32 51M44 29L40 51"/><Spark x={48} y={27}/></>
case 'trivia':return <><Path fill={gold} d="M21 43C-9 4 73 2 44 43L40 48H24Z"/><Path fill={mint} d="M23 46H41L37 55H27Z"/><Question/><Spark x={13} y={16}/><Spark x={52} y={37}/></>
case 'charades':return <><Path fill={gold} d="M9 11L40 17Q36 48 20 44Q6 38 9 11Z"/><Path d="M15 22L19 23M28 25L32 26M16 34Q21 29 26 35" fill="none"/><Path fill={milk} d="M24 29L55 20Q60 49 44 54Q31 54 24 29Z"/><Path fill="none" d="M32 35L36 34M46 32L50 31M37 42Q44 49 49 39"/><Spark x={45} y={14}/></>
case 'party':return <>{[16,48,32].map((x,i)=><G key={x} transform={`translate(${x} ${i===2?24:29})`}><Path fill={[ruby,mint,gold][i]} d="M-12 21Q-12 6 0 6Q12 6 12 21Z"/><Circle r={8} fill={milk}/></G>)}<Path fill={ruby} d="M23 19L29 5L40 17Z"/><Spark x={49} y={13}/></>
default:return <><Circle cx={32} cy={32} r={25} fill={gold}/>{Array.from({length:8},(_,i)=><G key={i} rotation={45*i} origin="32,32"><Path strokeWidth={1} fill={[ruby,milk,mint,ink][i%4]} d="M32 32V12A20 20 0 0 1 46.142 17.858Z"/><Circle cx={32} cy={10} r={1.6} fill={milk} stroke="none"/></G>)}<Spark x={32} y={32}/><Path fill={ruby} d="M26 5H38L32 16Z"/></>
}}
export function Emblem({id,size}:{id:GameId;size:number}){return <Svg width={size} height={size} viewBox="0 0 64 64"><G stroke={ink} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round"><Art id={id}/></G></Svg>}
