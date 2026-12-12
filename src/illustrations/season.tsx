import {useEffect,useState} from 'react';
import {useIsFocused} from 'expo-router';
import {AppState,StyleSheet,View,useWindowDimensions} from 'react-native';
import Animated,{cancelAnimation,Easing,useAnimatedStyle,useSharedValue,withRepeat,withTiming,type SharedValue} from 'react-native-reanimated';
import {useMotionReduced,useSettings} from '@/settings/settings-context';
import {palette} from '@/theme';


function Speck({index,clock,height}:{index:number;clock:SharedValue<number>;height:number}){
 const star=index%4===0;
 const style=useAnimatedStyle(()=>{
  const t=(clock.get()*(index%2+1)+index*.38197)%1;
  return {opacity:Math.sin(t*Math.PI)*(star?.48:.67),transform:[
   {translateY:t*height},{translateX:Math.sin(t*6.28+index)*15},{rotate:star?'45deg':'0deg'}]};
 });
 return <Animated.View style={[{position:'absolute',left:`${(index*37+7)%100}%`,width:star?5:3,height:star?5:3,borderRadius:star?0:2,backgroundColor:star?palette.parol:palette.capiz},style]}/>;
}
export function Season({glow=false}:{glow?:boolean}){
 const {height}=useWindowDimensions(),{settings}=useSettings(),reduced=useMotionReduced(),focused=useIsFocused();
 const [active,set]=useState(AppState.currentState==='active');
 const clock=useSharedValue(0);
 const running=active&&focused&&settings.festive&&!reduced;
 useEffect(()=>{const sub=AppState.addEventListener('change',v=>set(v==='active'));return ()=>sub.remove()},[]);
 useEffect(()=>{
 if(!running)return;
 clock.set(0);
 clock.set(withRepeat(withTiming(1,{duration:18000,easing:Easing.linear}),-1,false));
 return ()=>cancelAnimation(clock);
 },[clock,running]);
 const soft=useAnimatedStyle(()=>({opacity:.23-.14*Math.sin(25.133*clock.get())}));
 if(!running)return null;

 return <View style={[StyleSheet.absoluteFill,{overflow:'hidden'}]} pointerEvents="none" importantForAccessibility="no-hide-descendants">
 {glow?<Animated.View style={[{backgroundColor:palette.parol,position:'absolute',top:'8%',left:'8%',width:'84%',aspectRatio:1,borderRadius:100},soft]}/>:<>
 {Array.from({length:16},(_,i)=><Speck index={i} key={i} clock={clock} height={height}/>)}
 </>}
 </View>
}
