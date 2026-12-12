import * as fs from 'expo-file-system/legacy';
import { getDocumentAsync } from 'expo-document-picker';
import { playlist } from './playlist';

const folder = fs.documentDirectory + 'party-music/';
const local = /^[a-f0-9]{32}_[^/\\]+\.(mp3|m4a|wav|aac|ogg|flac)$/i;
export const bundled = playlist.map((p) => p.title);
export function resolveSong(id: string) {
  const song = playlist.find((x) => x.title === id || x.previous === id);
  if (song) return song;
  if (local.test(id)) return { title: id.slice(33), source: { uri: folder + encodeURIComponent(id) }, bpm: 0, seconds:0,mix:"" };
  throw Error('missing');
}
export async function listMusic() {
  if (!(await fs.getInfoAsync(folder)).exists) return bundled;
  return [...bundled, ...(await fs.readDirectoryAsync(folder)).filter((id) => local.test(id)).sort()];
}
export async function removeMusic(id: string) {
  if (!local.test(id)) throw Error('not local');
  await fs.deleteAsync(folder + encodeURIComponent(id), { idempotent: true });
}
export async function importMusic() {
  const pick = await getDocumentAsync({ type: 'audio/*', multiple: true, copyToCacheDirectory: true });
  if (pick.canceled) return;
  const ids = await listMusic();
  if (!(await fs.getInfoAsync(folder)).exists) await fs.makeDirectoryAsync(folder, { intermediates: true });
  let warning: 'existsAudio' | 'badAudio' | undefined;
  for (const { name, uri } of pick.assets) {
    try {
      const info = await fs.getInfoAsync(uri, { md5: true });
      if (!info.exists || !info.size || !info.md5) throw Error('empty');
      const id = info.md5 + '_' + name.replace(/[^\p{L}\p{N} ._-]/gu, '_').slice(-64);
      if (!local.test(id)) throw Error('unsupported');
      if (ids.some((x) => x.startsWith(info.md5 + '_'))) {
        warning ??= 'existsAudio';
        continue;
      }
      const to = folder + encodeURIComponent(id);
      try {
        await fs.copyAsync({ from: uri, to });
      } catch (e) {
        await removeMusic(id);
        throw e;
      }
      ids.push(id);
    } catch {
      warning = 'badAudio';
    } finally {
      if (fs.cacheDirectory && uri.startsWith(fs.cacheDirectory))
        await fs.deleteAsync(uri, { idempotent: true }).catch(() => {});
    }
  }
  return { ids, warning };
}
