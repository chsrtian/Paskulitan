import { fireEvent, render, screen } from '@testing-library/react-native';
import { begin, options, step, current, type Kind } from '@/games/night/logic';
import { Stage } from '@/screens/night/stage';
import { Setup } from '@/screens/night/setup';
import { gameStrings, translate } from '@/i18n/night';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 32, bottom: 24, left: 0, right: 0 }),
}));
afterEach(() => jest.restoreAllMocks());
jest.mock('@/settings/settings-context', () => ({
  useI18n: () => ({ d: jest.requireActual<typeof import('@/i18n/fil')>('@/i18n/fil').fil, lang: 'fil' }),
  useSettings:()=>({settings:jest.requireActual('@/settings/repository').defaultSettings,update:jest.fn()}),
  useMotionReduced: () => false,
}));
jest.mock('expo-router',()=>({useFocusEffect:jest.fn(),useIsFocused:()=>true}));
jest.setTimeout(30000);
const kinds: Kind[] = ['henyo', 'charades', 'bringme', 'trivia', 'gameshow', 'bayong', 'stopdance', 'trip'];
const send = jest.fn();
const props = { send, now: 4000, exit: jest.fn(), reset: jest.fn() };
function live(k: Kind) {
  const run = begin({ ...options(k), prizes: ['Secret1', 'Secret2', 'Secret3'], rounds: 1, names: ['Ana', 'Ben'] }, 68);
  return step(step(run, { type: 'start' }, 0), { type: 'time' }, 3000);
}
it.each(kinds)('renders %s setup and active controls at narrow dimensions', async (k) => {
  const rn = jest.requireActual<typeof import('react-native')>('react-native');
  const spy = jest
    .spyOn(rn, 'useWindowDimensions')
    .mockReturnValue({ width: 360, height: 720, scale: 2, fontScale: 1.5 });
  const t = translate('fil');
  const ui = await render(<Setup guests={[]} kind={k} start={jest.fn()} />);
  expect(screen.getByText(t(k))).toBeTruthy();
  const s = live(k);
  await ui.rerender(<Stage {...props} s={s} />);
  expect(screen.getByLabelText(t('pause'))).toBeTruthy();
  if (k === 'bayong') {
    expect(screen.queryByText('Secret1')).toBeNull();
    expect(screen.queryByText('Secret2')).toBeNull();
    const picked = step(s, { type: 'pick', i: 1 }, 4600);
    await ui.rerender(<Stage {...props} s={picked} />);
    for (const gift of picked.slots) expect(screen.queryByText(gift)).toBeNull();
    await ui.rerender(<Stage {...props} s={step(picked, { type: 'keep' }, 5000)} />);
    expect(screen.getByText(picked.slots[1])).toBeTruthy();
    expect(screen.queryByText(picked.slots[0])).toBeNull();
  }
  if (k === 'gameshow') {
    const answer = current(s)!.answers[0].fil;
    expect(screen.queryByText(answer)).toBeNull();
    await fireEvent.press(screen.getByText(t('host')));
    expect(screen.queryByText(answer)).toBeNull();
    await fireEvent.press(screen.getByText('Ben'));
    expect(send).toHaveBeenCalledWith('select', 1);
    await ui.rerender(<Stage {...props} s={step(s, { type: 'select', i: 1 }, 5000)} />);
    await fireEvent.press(screen.getByText(t('host')));
    expect(screen.getByText(answer)).toBeTruthy();
  }
  if (k === 'trivia') {
    expect(screen.queryByText(/^✓ /)).toBeNull();
    await ui.rerender(<Stage {...props} s={step(s, { type: 'hit', i: 0 }, 5000)} />);
    expect(screen.getByText(/^✓ /)).toBeTruthy();
  }
  if (k === 'henyo' || k === 'charades') {
    spy.mockReturnValue({ width: 720, height: 360, scale: 2, fontScale: 1.5 });
    await ui.rerender(<Stage {...props} now={4100} s={s} />);
    await fireEvent.press(screen.getByText(t('hit')));
    expect(send).toHaveBeenCalledWith('hit');
  }
  spy.mockRestore();
});
it('has distinct local verdict labels', () => expect(gameStrings.hit).not.toEqual(gameStrings.miss));

// On Vivo an Android Alert blurs the host activity before its callback.
it.each(['keep', 'accept', 'finish'] as const)('confirms %s without leaving the stage', async (action) => {
  const picked = step(live('bayong'), { type: 'pick', i: 1 }, 4600);
  const s = action === 'finish' ? live('stopdance')
    : step(picked, { type: 'offer', text: 'Biko' }, 4900);
  const dispatch = jest.fn();
  await render(<Stage {...props} s={s} send={dispatch} />);
  await fireEvent.press(screen.getByText(translate('fil')(action)));
  expect(dispatch).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Huwag na'));
  expect(dispatch).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText(translate('fil')(action)));
  await fireEvent.press(screen.getByText('Tapos na'));
  expect(dispatch).toHaveBeenCalledTimes(1);
  expect(dispatch).toHaveBeenCalledWith(action);
});

it('marks the Live Display window as internal until dismissed', async () => {
  const visibility = jest.fn();
  await render(<Stage {...props} s={live('henyo')} modalVisible={visibility} />);
  await fireEvent.press(screen.getByLabelText('Live Display'));
  expect(visibility).toHaveBeenLastCalledWith(true);
  await fireEvent.press(screen.getByText('Tapos na'));
  expect(visibility).toHaveBeenLastCalledWith(false);
});

it.each(['stopdance','trip'] as const)('groups track navigation and playback for %s', async (kind) => {
  const t = translate('fil');
  const dispatch = jest.fn();
  const s = live(kind);
  await render(<Stage {...props} s={s} send={dispatch} />);
  await fireEvent.press(screen.getByLabelText(t('afterTrack')));
  expect(dispatch).toHaveBeenCalledWith('track', 1);
  await fireEvent.press(screen.getByLabelText(t('beforeTrack')));
  expect(dispatch).toHaveBeenCalledWith('track', 19);
  await fireEvent.press(screen.getByLabelText(t('stopSong')));
  expect(dispatch).toHaveBeenCalledWith('freeze');
});
