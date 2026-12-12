import {sanitizeSettings} from '@/settings/repository';
import {resolveSong,bundled} from './library';
it('keeps mute, import IDs and old saved playlist references',()=>{
 const s=sanitizeSettings({soundEnabled:false,fxVolume:0,musicVolume:.4});
 expect(s).toMatchObject({soundEnabled:false,fxVolume:0,musicVolume:.4,backgroundVolume:.2});
 expect(resolveSong('Parol Parade').title).toBe('Deck the Halls');
 expect(resolveSong('f'.repeat(32)+'_test.mp3').title).toBe('test.mp3');
 expect(new Set(bundled).size).toBe(20);
});
it('defaults existing installs to the light sequence and ignores unknown styles', () => {
  expect(sanitizeSettings({}).lightMode).toBe('auto');
  expect(sanitizeSettings({ lightMode: 'fast' }).lightMode).toBe('auto');
  for (const lightMode of ['steady', 'chase', 'parol', 'twinkle']) {
    expect(sanitizeSettings({ lightMode }).lightMode).toBe(lightMode);
  }
});
