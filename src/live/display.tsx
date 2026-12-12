import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Parol } from '@/illustrations/parol';
import { palette as p, radius, space } from '@/theme';
import {useCallback,useEffect,useState,useSyncExternalStore} from 'react';
import {AppState,Linking,Modal,NativeModules,ScrollView,StyleSheet,View} from 'react-native';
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
 const insets=useSafeAreaInsets();
 const {lang,d}=useI18n(),t=translate(lang);
 const [open,setOpen]=useState(false),[help,hint]=useState(false);
 const {info,status,count}=useSyncExternalStore(subscribe,snapshot,snapshot);
 const show=(next:boolean)=>{onVisibility?.(next);setOpen(next)};
 useEffect(()=>()=>onVisibility?.(false),[onVisibility]);
 const label='Live Display'+(info?' · '+count:'');
 return <>
 {compact?<IconButton icon={count?'television-play':'television'} color={count?'#56e3ac':'#ffca59'} filled accessibilityLabel={label} onPress={()=>show(true)}/>:<Button label={label} icon="television" variant="secondary" onPress={()=>show(true)}/>}
 <Modal visible={open} onRequestClose={()=>show(false)} transparent animationType="fade">
   <View style={[styles.backdrop, {paddingTop: insets.top+space.xs, paddingBottom: insets.bottom+space.xs,
     paddingLeft: insets.left+space.sm, paddingRight: insets.right+space.sm}]}>
     <View style={styles.sheet}>
       <ScrollView contentContainerStyle={styles.content}>
         <View style={styles.heading}>
           <Parol size={44}/>
           <Txt variant="title" center>Live Display</Txt>
         </View>
         <Txt center tone={info?'accent':'muted'} accessibilityLiveRegion="polite">
           {status==='off' ? t('liveIntro') : t(status)+(count?' · '+count:'')}
         </Txt>
         {info && <>
           <Txt center selectable bold>{info.url}</Txt>
           <Txt center variant="title" tone="accent">PIN {info.pin}</Txt>
           <View style={styles.code}><QR url={info.url+'#'+info.secret}/></View>
           {reveal && <Button fullWidth variant="secondary" label={t(shown?'hideWord':'showWord')} onPress={()=>{reveal();show(false)}}/>}
           <Button fullWidth label={t('endLive')} onPress={stop}/>
         </>}
         <Button fullWidth icon="wifi" variant={info?'secondary':'primary'} disabled={status==='starting'}
           label={t(info?'rotateKey':'startLive')} onPress={()=>void start(false)}/>
         {status==='wifi' && <Button fullWidth variant="ghost" label={t('usbOnly')} onPress={()=>void start(true)}/>}
         <Txt center variant="caption" tone="muted">{t('networkHelp')}</Txt>
         <View style={styles.divider}/>
         <Button fullWidth icon="cast" variant="secondary" label={t('mirror')}
           onPress={()=>void Linking.sendIntent('android.settings.CAST_SETTINGS').catch(()=>hint(true))}/>
         <Txt center variant="caption" tone="muted">{t('mirrorWarn')}</Txt>
         {help && <Txt center>{t('mirrorHelp')}</Txt>}
       </ScrollView>
       <View style={styles.divider}/>
       <Button fullWidth variant="ghost" label={d.common.done} onPress={()=>show(false)}/>
     </View>
   </View>
 </Modal></>
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: p.scrim },
  sheet: { width: '100%', maxWidth: 448, maxHeight: '100%', flexShrink: 1, backgroundColor: p.gabi,
    borderRadius: radius.lg, borderWidth: 1, borderColor: p.hairline, overflow: 'hidden' },
  content: { padding: space.md, gap: space.sm },
  heading: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space.xs, flexWrap: 'wrap' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: p.hairline },
  code: { alignSelf: 'center' },
});
