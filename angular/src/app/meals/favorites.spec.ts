import { FAVORITES_KEY, isFavorite, readFavorites, toggleFavorite, writeFavorites } from './favorites';
import type { MealSummary } from './meals';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    data,
  };
}

const lasanha: MealSummary = { id: '1', name: 'Lasanha', thumbnail: 'a.jpg', category: 'Pasta' };
const bolo: MealSummary = { id: '2', name: 'Bolo', thumbnail: 'b.jpg' };

describe('favoritos', () => {
  it('começa vazio quando não há nada salvo', () => {
    expect(readFavorites(memoryStorage())).toEqual([]);
  });

  it('ignora JSON quebrado e itens sem id ou nome', () => {
    expect(readFavorites(memoryStorage({ [FAVORITES_KEY]: '{oops' }))).toEqual([]);
    const saved = JSON.stringify([lasanha, { id: 3 }, null, 'texto']);
    expect(readFavorites(memoryStorage({ [FAVORITES_KEY]: saved }))).toEqual([lasanha]);
  });

  it('adiciona no começo e remove quando já existe', () => {
    let list = toggleFavorite([], lasanha);
    list = toggleFavorite(list, bolo);
    expect(list.map((m) => m.id)).toEqual(['2', '1']);
    expect(isFavorite(list, '1')).toBe(true);

    list = toggleFavorite(list, lasanha);
    expect(list.map((m) => m.id)).toEqual(['2']);
    expect(isFavorite(list, '1')).toBe(false);
  });

  it('grava e lê de volta do storage', () => {
    const storage = memoryStorage();
    writeFavorites(storage, [lasanha]);
    expect(readFavorites(storage)).toEqual([lasanha]);
  });

  it('não quebra quando o storage recusa a gravação', () => {
    const storage = {
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(() => writeFavorites(storage, [lasanha])).not.toThrow();
  });
});
