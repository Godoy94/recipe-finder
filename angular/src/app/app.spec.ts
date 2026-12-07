import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { App } from './app';
import { FAVORITES_KEY } from './meals/favorites';
import { MealService } from './meals/meal.service';
import { MealDetail, MealSummary } from './meals/meals';

const lasanha: MealSummary = { id: '1', name: 'Lasagne', thumbnail: 'l.jpg', category: 'Pasta', area: 'Italian' };
const tiramisu: MealSummary = { id: '2', name: 'Tiramisu', thumbnail: 't.jpg', category: 'Dessert', area: 'Italian' };
const lasanhaDetail: MealDetail = {
  ...lasanha,
  category: 'Pasta',
  area: 'Italian',
  instructions: ['Cozinhe a massa.', 'Monte as camadas.', 'Asse por 40 minutos.'],
  ingredients: [
    { name: 'Massa', measure: '500 g' },
    { name: 'Molho de tomate', measure: '2 xícaras' },
  ],
  tags: ['Massa'],
  youtube: 'https://www.youtube.com/watch?v=abc',
  source: null,
};

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;
  const meals = {
    findMeals: vi.fn(),
    getMeal: vi.fn(),
    listCategories: vi.fn(),
    listAreas: vi.fn(),
  };

  function button(text: string): HTMLButtonElement {
    const found = Array.from(element.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === text || b.getAttribute('aria-label') === text,
    );
    if (!found) throw new Error(`Botão "${text}" não encontrado`);
    return found;
  }

  async function click(target: HTMLElement) {
    target.click();
    await fixture.whenStable();
  }

  async function searchFor(text: string) {
    const input = element.querySelector<HTMLInputElement>('#busca')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    await click(button('Buscar'));
  }

  async function createApp() {
    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  beforeEach(async () => {
    localStorage.clear();
    Object.values(meals).forEach((fn) => fn.mockReset());
    meals.listCategories.mockReturnValue(of(['Pasta', 'Dessert']));
    meals.listAreas.mockReturnValue(of(['Italian', 'French']));
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: MealService, useValue: meals }],
    }).compileComponents();
  });

  it('mostra o estado inicial, os filtros traduzidos e o botão desabilitado', async () => {
    await createApp();
    expect(element.querySelector('[data-testid=empty-state]')?.textContent).toContain('O que vamos cozinhar hoje?');
    expect(button('Buscar').disabled).toBe(true);
    const categoryOptions = Array.from(element.querySelectorAll('#categoria option')).map((o) => o.textContent?.trim());
    expect(categoryOptions).toEqual(['Todas', 'Massas', 'Sobremesa']);
    expect(element.querySelector('#origem')?.textContent).toContain('Italiana');
  });

  it('busca pelo nome e mostra os cards com a contagem', async () => {
    meals.findMeals.mockReturnValue(of([lasanha, tiramisu]));
    await createApp();
    await searchFor('la');

    expect(meals.findMeals).toHaveBeenCalledWith({ query: 'la', category: '', area: '' });
    expect(element.textContent).toContain('2 receitas encontradas');
    expect(element.querySelectorAll('[data-testid=recipe-card]')).toHaveLength(2);
  });

  it('permite buscar só por categoria', async () => {
    meals.findMeals.mockReturnValue(of([tiramisu]));
    await createApp();
    const select = element.querySelector<HTMLSelectElement>('#categoria')!;
    select.value = 'Dessert';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    await click(button('Buscar'));

    expect(meals.findMeals).toHaveBeenCalledWith({ query: '', category: 'Dessert', area: '' });
    expect(element.textContent).toContain('1 receita encontrada');
  });

  it('avisa quando não encontra nada', async () => {
    meals.findMeals.mockReturnValue(of([]));
    await createApp();
    await searchFor('xyz');
    expect(element.textContent).toContain('Nenhuma receita encontrada.');
  });

  it('mostra erro e deixa tentar de novo', async () => {
    meals.findMeals.mockReturnValueOnce(throwError(() => new Error('offline'))).mockReturnValueOnce(of([lasanha]));
    await createApp();
    await searchFor('lasagne');

    expect(element.querySelector('[role=alert]')?.textContent).toContain('Não foi possível buscar as receitas agora.');
    await click(button('Tentar novamente'));
    expect(element.textContent).toContain('1 receita encontrada');
  });

  it('abre a receita com ingredientes e modo de preparo e volta para a lista', async () => {
    meals.findMeals.mockReturnValue(of([lasanha]));
    meals.getMeal.mockReturnValue(of(lasanhaDetail));
    await createApp();
    await searchFor('lasagne');
    await click(element.querySelector<HTMLButtonElement>('[data-testid=recipe-card] button.mt-auto')!);

    expect(meals.getMeal).toHaveBeenCalledWith('1');
    const title = element.querySelector('h2');
    expect(title?.textContent).toContain('Lasagne');
    expect(document.activeElement).toBe(title);
    expect(element.querySelectorAll('[data-testid=ingredients] li')).toHaveLength(2);
    expect(element.querySelectorAll('[data-testid=steps] li')).toHaveLength(3);
    expect(element.querySelector('a[href*="youtube"]')?.textContent).toContain('Ver vídeo');

    await click(button('← Voltar para a lista'));
    expect(element.querySelectorAll('[data-testid=recipe-card]')).toHaveLength(1);
  });

  it('mostra erro quando o detalhe não carrega', async () => {
    meals.findMeals.mockReturnValue(of([lasanha]));
    meals.getMeal.mockReturnValue(throwError(() => new Error('500')));
    await createApp();
    await searchFor('lasagne');
    await click(element.querySelector<HTMLButtonElement>('[data-testid=recipe-card] button.mt-auto')!);
    expect(element.querySelector('[role=alert]')?.textContent).toContain('Não foi possível abrir essa receita.');
  });

  it('favorita, salva no localStorage e lista na aba Favoritos', async () => {
    meals.findMeals.mockReturnValue(of([lasanha, tiramisu]));
    await createApp();
    await searchFor('a');

    await click(button('Favoritar Tiramisu'));
    expect(button('Remover Tiramisu dos favoritos').getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY)!)).toEqual([tiramisu]);

    await click(button('Favoritos (1)'));
    const cards = element.querySelectorAll('[data-testid=recipe-card]');
    expect(cards).toHaveLength(1);
    expect(cards[0].textContent).toContain('Tiramisu');

    await click(button('Remover Tiramisu dos favoritos'));
    expect(element.querySelector('[data-testid=no-favorites]')).not.toBeNull();
  });

  it('carrega os favoritos salvos ao abrir', async () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([lasanha]));
    await createApp();
    await click(button('Favoritos (1)'));
    expect(element.textContent).toContain('Lasagne');
  });
});
