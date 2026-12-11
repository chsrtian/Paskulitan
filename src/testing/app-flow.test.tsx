/**
 * End-to-end flow through the real routes and screens (rendered in Jest, not on a device):
 * home → raffle setup → add entrants → spin → winner reveal → history, plus language switching.
 * Persistence is real SQL on an in-memory SQLite database (see jest.setup.js).
 */
import { fireEvent, renderRouter, screen, testRouter, waitFor } from 'expo-router/testing-library';

jest.setTimeout(60_000);

async function openApp() {
  const r = await renderRouter('./src/app', { initialUrl: '/' });
  // Wait for the database, settings and the brand splash to finish.
  await waitFor(() => expect(screen.getByText('Simulan ang Raffle')).toBeTruthy(), { timeout: 10_000 });
  await waitFor(() => expect(screen.queryByText('Ang saya ng Paskong Pinoy, nasa isang app!', { exact: true })).toBeTruthy());
  return r;
}

describe('app flow', () => {
  it('shows all ten modules in Filipino, with only Raffle playable', async () => {
    await openApp();
    for (const name of ['Pinoy Henyo', 'Raffle Roulette', 'Monito Monita', 'Pinoy Game Show', 'Stop Dance', 'Bring Me', 'Christmas Bingo', 'Pinoy Trivia', 'Charades', 'Party Manager']) {
      expect(screen.getAllByText(name).length).toBeGreaterThan(0);
    }
    expect(screen.getAllByText('PREVIEW')).toHaveLength(8);
    expect(screen.getAllByText('LARO NA')).toHaveLength(1);
  });

  it('opens a preview game honestly, without a play button', async () => {
    const r = await openApp();
    await fireEvent.press(screen.getByLabelText(/^Pinoy Henyo\./));
    await waitFor(() => expect(r.getPathname()).toBe('/games/henyo'));
    expect(screen.getByText('Hindi pa ito puwedeng laruin')).toBeTruthy();
    expect(screen.queryByText('Laro na!')).toBeNull();
  });

  it('runs a full raffle: entrants persist, the reveal shows the recorded winner, history lists it', async () => {
    const r = await openApp();
    await fireEvent.press(screen.getByText('Simulan ang Raffle'));
    await waitFor(() => expect(r.getPathname()).toBe('/raffle'));

    await fireEvent.changeText(screen.getByLabelText('Premyo'), '₱500 GCash');
    await fireEvent(screen.getByLabelText('Premyo'), 'endEditing');
    await fireEvent.changeText(screen.getByLabelText('Pangalan ng kalahok'), 'Ana, Ben, Cora, ana');
    await fireEvent.press(screen.getByText('Idagdag'));
    await waitFor(() => expect(screen.getByText('3 kalahok')).toBeTruthy());
    expect(screen.getByText(/Nasa listahan na: ana/)).toBeTruthy(); // duplicate refused, case-insensitive

    await fireEvent.press(screen.getAllByText('Simulan ang Raffle').at(-1)!);
    await waitFor(() => expect(r.getPathname()).toBe('/raffle/spin'));
    expect(screen.getByText('₱500 GCash')).toBeTruthy();

    await fireEvent.press(screen.getByText('Paikutin!'));
    await waitFor(() => expect(screen.getByText('Panalo!')).toBeTruthy(), { timeout: 10_000 });
    const winner = ['Ana', 'Ben', 'Cora'].find((n) => screen.queryAllByText(n).length > 0);
    expect(winner).toBeDefined();
    expect(screen.getByText('Nanalo ng ₱500 GCash')).toBeTruthy();

    await fireEvent.press(screen.getByText('Tapos na'));
    await waitFor(() => expect(screen.queryByText('Panalo!')).toBeNull());
    // With "win only once" on (default), two remain eligible.
    expect(screen.getByLabelText('Kasali: 2')).toBeTruthy();
    expect(screen.getByLabelText('Nanalo: 1')).toBeTruthy();

    // Back on setup, the winners link opens the persisted history with the same winner and prize.
    await testRouter.back('/raffle');
    await fireEvent.press(screen.getByText('Mga Nanalo (1)'));
    await waitFor(() => expect(r.getPathname()).toBe('/raffle/history'));
    expect(screen.getAllByText(winner!).length).toBeGreaterThan(0);
    expect(screen.getAllByText('₱500 GCash').length).toBeGreaterThan(0);
  });

  it('switches every screen to English and Bisaya from Settings', async () => {
    const r = await openApp();
    await fireEvent.press(screen.getByLabelText('Settings'));
    await waitFor(() => expect(r.getPathname()).toBe('/settings'));
    await fireEvent.press(screen.getByText('English'));
    await waitFor(() => expect(screen.getByText('Language')).toBeTruthy());
    await fireEvent.press(screen.getByText('Bisaya'));
    await waitFor(() => expect(screen.getByText('Pinulongan')).toBeTruthy());
  });
});
