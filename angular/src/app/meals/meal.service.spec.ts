import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { MealService } from './meal.service';

const BASE = 'https://www.themealdb.com/api/json/v1/1/';

describe('MealService', () => {
  let service: MealService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(MealService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('busca pelo nome e converte a resposta', async () => {
    const result = firstValueFrom(service.searchByName('penne arrabiata'));
    const req = http.expectOne((r) => r.url === BASE + 'search.php');
    expect(req.request.params.get('s')).toBe('penne arrabiata');
    req.flush({ meals: [{ idMeal: '1', strMeal: 'Arrabiata', strMealThumb: 'a.jpg', strCategory: 'Pasta', strArea: 'Italian' }] });
    expect(await result).toEqual([{ id: '1', name: 'Arrabiata', thumbnail: 'a.jpg', category: 'Pasta', area: 'Italian' }]);
  });

  it('devolve lista vazia quando a API manda meals: null', async () => {
    const result = firstValueFrom(service.searchByName('xyz'));
    http.expectOne((r) => r.url === BASE + 'search.php').flush({ meals: null });
    expect(await result).toEqual([]);
  });

  it('propaga o erro HTTP', async () => {
    const result = firstValueFrom(service.searchByName('bolo'));
    http.expectOne((r) => r.url === BASE + 'search.php').flush('falhou', { status: 500, statusText: 'Server Error' });
    await expect(result).rejects.toBeTruthy();
  });

  it('com nome e filtros, faz uma busca só e filtra no cliente', async () => {
    const result = firstValueFrom(service.findMeals({ query: ' chicken ', category: 'Chicken', area: 'Italian' }));
    const req = http.expectOne((r) => r.url === BASE + 'search.php');
    expect(req.request.params.get('s')).toBe('chicken');
    req.flush({
      meals: [
        { idMeal: '1', strMeal: 'Chicken Curry', strMealThumb: '', strCategory: 'Chicken', strArea: 'Indian' },
        { idMeal: '2', strMeal: 'Chicken Alfredo', strMealThumb: '', strCategory: 'Chicken', strArea: 'Italian' },
      ],
    });
    expect((await result).map((m) => m.name)).toEqual(['Chicken Alfredo']);
  });

  it('sem nome e com os dois filtros, cruza as duas listas', async () => {
    const result = firstValueFrom(service.findMeals({ query: '', category: 'Dessert', area: 'French' }));
    http
      .expectOne((r) => r.url === BASE + 'filter.php' && r.params.get('c') === 'Dessert')
      .flush({ meals: [{ idMeal: '1', strMeal: 'A', strMealThumb: '' }, { idMeal: '2', strMeal: 'B', strMealThumb: '' }] });
    http
      .expectOne((r) => r.url === BASE + 'filter.php' && r.params.get('a') === 'French')
      .flush({ meals: [{ idMeal: '2', strMeal: 'B', strMealThumb: '' }] });
    expect(await result).toEqual([{ id: '2', name: 'B', thumbnail: '', category: 'Dessert', area: 'French' }]);
  });

  it('não chama a API quando não há filtro', async () => {
    expect(await firstValueFrom(service.findMeals({ query: ' ', category: '', area: '' }))).toEqual([]);
    http.expectNone(() => true);
  });

  it('carrega o detalhe ou null quando o id não existe', async () => {
    const found = firstValueFrom(service.getMeal('9'));
    http
      .expectOne((r) => r.url === BASE + 'lookup.php' && r.params.get('i') === '9')
      .flush({ meals: [{ idMeal: '9', strMeal: 'Pudim', strMealThumb: '', strInstructions: 'Misture.\nAsse.', strIngredient1: 'Leite', strMeasure1: '1 l' }] });
    const meal = await found;
    expect(meal?.instructions).toEqual(['Misture.', 'Asse.']);
    expect(meal?.ingredients).toEqual([{ name: 'Leite', measure: '1 l' }]);

    const missing = firstValueFrom(service.getMeal('0'));
    http.expectOne((r) => r.url === BASE + 'lookup.php').flush({ meals: null });
    expect(await missing).toBeNull();
  });

  it('lista categorias e origens', async () => {
    const categories = firstValueFrom(service.listCategories());
    http.expectOne((r) => r.params.get('c') === 'list').flush({ meals: [{ strCategory: 'Beef' }, { strCategory: 'Dessert' }] });
    expect(await categories).toEqual(['Beef', 'Dessert']);

    const areas = firstValueFrom(service.listAreas());
    http.expectOne((r) => r.params.get('a') === 'list').flush({ meals: [{ strArea: 'Italian' }] });
    expect(await areas).toEqual(['Italian']);
  });
});
