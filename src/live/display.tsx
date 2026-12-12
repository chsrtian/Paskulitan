import {useCallback,useEffect,useState,useSyncExternalStore} from 'react';
import {AppState,Linking,Modal,NativeModules,ScrollView,View} from 'react-native';
import {useFocusEffect} from 'expo-router';
import {toQR} from 'toqr';
import Svg,{Path,Rect} from 'react-native-svg';
import {Button} from '@/components/button';
import {IconButton} from '@/components/icon-button';
import {Txt} from '@/components/txt';
import {useI18n} from '@/settings/settings-context';
import {translate} from '@/i18n/night';
import type {PublicView} from './project';
import {receiver} from './receiver';

interface Session {url:string;secret:string;pin:string}
const server=NativeModules.PaskulitanDisplay as undefined|{
 start:(html:string,usb:boolean)=>Promise<Session>;stop:()=>void;status:()=>Promise<number>;publish:(json:string)=>void;
};
const listeners=new Set<()=>void>();
function subscribe(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn)}}
let state:{info?:Session;status:'off'|'starting'|'waiting'|'connected'|'lost'|'liveEnded'|'wifi'|'permission';count:number}={status:'off',count:0};
const snapshot=()=>state;
export const useLiveSession=()=>useSyncExternalStore(subscribe,snapshot,snapshot).info;
function set(next:typeof state){state=next;listeners.forEach(fn=>fn())}
let check:ReturnType<typeof setInterval>|undefined,foreground:ReturnType<typeof AppState.addEventListener>|undefined;
let page='{}',owner:symbol|undefined;
function stop(){
 clearInterval(check);foreground?.remove();server?.stop();set({status:'liveEnded',count:0});
}
async function start(usb:boolean){
 stop();set({status:'starting',count:0});
 try{
  if(!server)throw Error();
  const info=await server.start(receiver,usb);
  set({info,status:'waiting',count:0});server.publish(page);
  foreground=AppState.addEventListener('change',s=>{if(s!=='active')stop()});
  check=setInterval(async()=>{
    const count=await server.status().catch(()=>-1);
    if(state.info!==info)return;
    if(count<0){stop();return}
    if(count!==state.count)set({info,status:count?'connected':'lost',count});
  },900);
 }catch(e){set({status:(e as {code?:string}).code==='NETWORK'?'wifi':'permission',count:0})}
}
export function usePublicPage(view:PublicView){
 const json=JSON.stringify(view);
 useFocusEffect(useCallback(()=>{
   const id=Symbol();owner=id;
   page=json;
   if(state.info)server?.publish(page);
   return ()=>{if(owner===id){owner=undefined;page='{}';Promise.resolve().then(()=>{if(!owner&&state.info)server?.publish(page)})}}
 },[json]));
}
function QR({url}:{url:string}){
 const bits=toQR(url),n=Math.sqrt(bits.length);
 let d='';
 bits.forEach((bit,i)=>{if(bit)d+='M'+(i%n)+' '+Math.floor(i/n)+'h1v1h-1z'});
 return <Svg width={196} height={196} viewBox={`-4 -4 ${n+8} ${n+8}`}><Rect x={-4} y={-4} width={n+8} height={n+8} fill="white"/><Path d={d} fill="black"/></Svg>
}
export function Live({compact=false,reveal,shown,onVisibility}:{onVisibility?:(value:boolean)=>void;compact?:boolean;reveal?:()=>void;shown?:boolean}){
 const {lang,d}=useI18n(),t=translate(lang);
 const [open,setOpen]=useState(false),[help,hint]=useState(false);
 const {info,status,count}=useSyncExternalStore(subscribe,snapshot,snapshot);
 const show=(next:boolean)=>{onVisibility?.(next);setOpen(next)};
 useEffect(()=>()=>onVisibility?.(false),[onVisibility]);
 const label='Live Display'+(info?' · '+count:'');
 return <>
 {compact?<IconButton icon={count?'television-play':'television'} color={count?'#56e3ac':'#ffca59'} filled accessibilityLabel={label} onPress={()=>show(true)}/>:<Button label={label} icon="television" variant="secondary" onPress={()=>show(true)}/>}
 <Modal visible={open} onRequestClose={()=>show(false)} transparent animationType="fade">
 <View style={{flex:1,backgroundColor:'#071222ed',paddingVertical:55,paddingHorizontal:18}}>
 <ScrollView style={{backgroundColor:'#172845',borderRadius:20}} contentContainerStyle={{padding:18,gap:12,alignItems:'center'}}>
 <Txt variant="title" tone="accent">Live Display</Txt>
 <Txt center bold>{t(status)}{count?' · '+count:''}</Txt>
 {info&&<><Txt center selectable bold>{info.url}</Txt><Txt variant="title">PIN {info.pin}</Txt>
 <QR url={info.url+'#'+info.secret}/>
 <Button fullWidth label={t('endLive')} onPress={stop}/>
 {reveal&&<Button variant="secondary" label={t(shown?'hideWord':'showWord')} onPress={()=>{reveal();show(false)}}/>}</>}
 <Txt center>{t('networkHelp')}</Txt>
 <Button fullWidth disabled={status==='starting'} label={t(info?'rotateKey':'startLive')} onPress={()=>void start(false)}/>
 {status==='wifi'&&<Button variant="ghost" label={t('usbOnly')} onPress={()=>void start(true)}/>}
 <Txt center tone="muted">{t('mirrorWarn')}</Txt>
 <Button variant="secondary" label={t('mirror')} onPress={()=>void Linking.sendIntent('android.settings.CAST_SETTINGS').catch(()=>hint(true))}/>
 {help&&<Txt>{t('mirrorHelp')}</Txt>}
 </ScrollView>
 <Button variant="ghost" label={d.common.done} onPress={()=>show(false)}/>
 </View></Modal></>
}