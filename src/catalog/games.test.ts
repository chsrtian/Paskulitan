import { catalog, categories, findGame, gamesIn } from './games';

describe('catalog', () => {
  it('keeps all ten approved modules', () => {
    expect(catalog.map((g) => g.id).sort()).toEqual(
      ['bingo', 'bringme', 'charades', 'gameshow', 'henyo', 'monito', 'party', 'raffle', 'stopdance', 'trivia'].sort(),
    );
  });

  it('all ten games are playable via detail or standalone routes', () => {
    expect(catalog.filter((g) => g.status === 'playable')).toHaveLength(10);
    for (const g of catalog) expect(findGame(g.id)).toBe(g);
  });

  it('every category has at least one game and filtering puts playable first', () => {
    for (const c of categories) expect(gamesIn(c).length).toBeGreaterThan(0);
    expect(gamesIn('all')[0].id).toBe('raffle');
    expect(gamesIn('all')).toHaveLength(catalog.length);
    expect(findGame('nope')).toBeUndefined();
  });
});
