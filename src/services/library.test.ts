import { createAudioPlayer } from 'expo-audio';
import * as fs from 'expo-file-system/legacy';
import { getDocumentAsync } from 'expo-document-picker';
import { bundled, importMusic, listMusic, removeMusic } from './library';
import { playTrack, silence } from './transport';
it('reuses the paused player, stops on focus loss and cancels deferred play', async () => {
  const stop = jest.fn(),
    create = jest.mocked(createAudioPlayer);
  await playTrack(bundled[0], 0.7, stop);
  const p = create.mock.results[0].value;
  silence();
  await playTrack(bundled[0], 0.7, stop);
  expect(create).toHaveBeenCalledTimes(1);
  expect(p.play).toHaveBeenCalledTimes(2);
  expect(p.seekTo).not.toHaveBeenCalled();
  const status = p.addListener.mock.calls.at(-1)[1];
  status({ playing: true });
  status({ playing: false });
  expect(stop).toHaveBeenCalledWith(false);
  expect(p.remove).toHaveBeenCalled();
  const later = playTrack(bundled[1], 0.7, stop);
  silence(true);
  await later;
  expect(create).toHaveBeenCalledTimes(1);
});
it('rehydrates a copied file from documents, deduplicates and removes only that copy', async () => {
  const hash = 'a'.repeat(32),
    id = hash + '_Ana.mp3',
    uri = 'file:///cache/song',
    asset = { uri, lastModified: 0, name: 'Ana.mp3' };
  jest.mocked(getDocumentAsync).mockResolvedValueOnce({ canceled: false, assets: [asset, asset] });
  const info = { exists: true as const, uri, size: 1200, isDirectory: false, modificationTime: 0, md5: hash };
  jest.mocked(fs.getInfoAsync).mockResolvedValue(info);
  jest.mocked(fs.readDirectoryAsync).mockResolvedValueOnce([]).mockResolvedValue([id]);
  expect((await importMusic())?.warning).toBe('existsAudio');
  expect(fs.copyAsync).toHaveBeenCalledTimes(1);
  expect(await listMusic()).toContain(id);
  await removeMusic(id);
  expect(fs.deleteAsync).toHaveBeenLastCalledWith('file:///docs/party-music/' + id, { idempotent: true });
  await expect(removeMusic('../original.mp3')).rejects.toThrow();
});
