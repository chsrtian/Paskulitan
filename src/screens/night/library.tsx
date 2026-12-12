import {AppState} from 'react-native';
import {useSettings} from '@/settings/settings-context';
import {TextField} from '@/components/text-field';
import {useExclusiveMusic} from '@/services/ambience';
import {playTrack,silence} from '@/services/transport';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useI18n } from '@/settings/settings-context';
import { translate } from '@/i18n/night';
import { Button } from '@/components/button';
import { Txt } from '@/components/txt';
import { bundled, importMusic, listMusic, removeMusic, resolveSong } from '@/services/library';
import type { Config } from '@/games/night/logic';

export function Library(props:{ambient:true}|{ambient?:false;c:Config;patch:(p:Partial<Config>)=>void}) {
 const {settings,update}=useSettings();
 const [ids,setIds]=useState(bundled);
 const [query,search]=useState('');
 const [preview,listen]=useState('');
 useExclusiveMusic(!!preview);
 const c=props.ambient?{tracks:ids,track:Math.max(0,ids.indexOf(settings.backgroundTrack))}:props.c;
 const patch=(p:{tracks:string[];track:number})=>{
   if(props.ambient){setIds(p.tracks);update({backgroundTrack:p.tracks[p.track]})}
   else props.patch(p);
 };
  const { lang, d } = useI18n(),
    t = translate(lang);
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [open, show] = useState(false);
  const tracks = c.tracks.length ? c.tracks : bundled;
  const pick = (ids: string[], index: number) => patch({ tracks: ids, track: index });
  useEffect(() => {
    let alive = true;
    listMusic()
      .then((ids) => {
        if (alive){
          if(props.ambient) setIds(ids);
          else patch({ tracks: ids, track: Math.max(0,ids.indexOf(resolveSong(tracks[c.track]).title)) });
        }
      })
      .catch(() => {
        if (alive) setError(t('badAudio'));
      });
    return () => {
      alive = false;
    };
    // Setup owns this initial directory snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(()=>{
   if(!preview || !settings.soundEnabled)return;
   const sub=AppState.addEventListener('change',a=>{if(a!=='active'){silence(true);listen('')}});
   void playTrack(preview,props.ambient?settings.backgroundVolume:settings.musicVolume,bad=>{listen('');if(bad)setError(translate(lang)('badAudio'))});
   return ()=>{sub.remove();silence(true)}
  },[preview,settings.soundEnabled,settings.musicVolume,settings.backgroundVolume,props.ambient,lang]);
  const add = async () => {
    setBusy(true);
    setError('');
    try {
      const result = await importMusic();
      if (result) {
        listen('');pick(result.ids, result.ids.length > tracks.length ? result.ids.length - 1 : c.track);
        if (result.warning) setError(t(result.warning));
        show(true);
      }
    } catch {
      setError(t('badAudio'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Button
        label={t('track') + ' · ' + resolveSong(tracks[c.track]).title + ' ▾'}
        variant="secondary"
        onPress={() => show(!open)}
      />
      <View style={{flexDirection:'row',alignItems:'center'}}>
      <Button variant="ghost" accessibilityLabel={t('track')+' −1'} label="◀" onPress={()=>{listen('');pick(tracks,(c.track+tracks.length-1)%tracks.length)}}/>
      <View style={{flex:1}}><Button variant="ghost" disabled={!settings.soundEnabled} label={preview?'Ⅱ': '▶ '+t('preview')} onPress={()=>listen(preview?'':tracks[c.track])}/></View>
      <Button variant="ghost" accessibilityLabel={t('track')+' +1'} label="▶" onPress={()=>{listen('');pick(tracks,(c.track+1)%tracks.length)}}/>
      </View>
      {open && <>
       <TextField label={t('searchMusic')} value={query} onChangeText={search}/>
       <Button variant="ghost" label={t('randomTrack')} onPress={()=>{listen('');pick(tracks,(c.track+1+Math.floor(Math.random()*(tracks.length-1)))%tracks.length)}}/>
      </>}
      <Button disabled={busy} label={t('importAudio')} variant="ghost" onPress={add} />
      {!!error && (
        <Txt accessibilityLiveRegion="polite" tone="danger">
          {error}
        </Txt>
      )}
      {open &&
        tracks.map((id, i) => resolveSong(id).title.toLowerCase().includes(query.trim().toLowerCase()) && (
          <View key={id} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Button
                variant={i === c.track ? 'primary' : 'ghost'}
                label={resolveSong(id).title+' · '+(resolveSong(id).seconds?Math.floor(resolveSong(id).seconds/60)+':'+String(resolveSong(id).seconds%60).padStart(2,'0'):t('localMusic'))}
                onPress={() => {
                  listen('');pick(tracks, i);
                  show(false);
                }}
              />
            </View>
            {i >= bundled.length && (
              <Button
                label="×"
                accessibilityLabel={d.common.remove + ' ' + resolveSong(id).title}
                variant="ghost"
                onPress={() =>
                  Alert.alert(t('removeAudio'), resolveSong(id).title, [
                    { text: d.common.cancel },
                    {
                      text: d.common.remove,
                      onPress: () =>
                        void removeMusic(id)
                          .then(() =>
                            pick(
                              tracks.filter((x) => x !== id),
                              0,
                            ),
                          )
                          .catch(() => setError(t('badAudio'))),
                    },
                  ])
                }
              />
            )}
          </View>
        ))}
    </>
  );
}
