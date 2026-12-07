import {
  areaLabel,
  categoryLabel,
  extractIngredients,
  filterMeals,
  hasAnyFilter,
  intersectById,
  resultsLabel,
  splitInstructions,
  toDetail,
  toSummary,
  type MealSummary,
  type RawMeal,
} from './meals';

const rawMeal: RawMeal = {
  idMeal: '52772',
  strMeal: ' Teriyaki Chicken Casserole ',
  strMealThumb: 'https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg',
  strCategory: 'Chicken',
  strArea: 'Japanese',
  strInstructions: 'STEP 1\r\nPreheat oven to 350.\r\n\r\nSTEP 2\r\nCombine soy sauce.\n3.\nServe.',
  strTags: 'Meat, Casserole,',
  strYoutube: 'https://www.youtube.com/watch?v=4aZr5hZXP_s',
  strSource: '',
  strIngredient1: 'soy sauce',
  strMeasure1: '3/4 cup',
  strIngredient2: ' water ',
  strMeasure2: null,
  strIngredient3: '',
  strMeasure3: ' ',
  strIngredient4: 'brown sugar',
  strMeasure4: '1/2 cup ',
  strIngredient20: null,
};

describe('conversão da resposta da TheMealDB', () => {
  it('monta o resumo limpando espaços', () => {
    expect(toSummary(rawMeal)).toEqual({
      id: '52772',
      name: 'Teriyaki Chicken Casserole',
      thumbnail: rawMeal['strMealThumb'],
      category: 'Chicken',
      area: 'Japanese',
    });
  });

  it('não inclui categoria e origem quando a API não manda', () => {
    const summary = toSummary({ idMeal: '1', strMeal: 'Bolo', strMealThumb: 'x.jpg' });
    expect(summary).toEqual({ id: '1', name: 'Bolo', thumbnail: 'x.jpg' });
  });

  it('extrai só os ingredientes preenchidos, com a medida', () => {
    expect(extractIngredients(rawMeal)).toEqual([
      { name: 'soy sauce', measure: '3/4 cup' },
      { name: 'water', measure: '' },
      { name: 'brown sugar', measure: '1/2 cup' },
    ]);
  });

  it('quebra o modo de preparo em passos e ignora os marcadores', () => {
    expect(splitInstructions(rawMeal['strInstructions'])).toEqual([
      'Preheat oven to 350.',
      'Combine soy sauce.',
      'Serve.',
    ]);
    expect(splitInstructions(null)).toEqual([]);
  });

  it('monta o detalhe completo com tags, vídeo e fonte vazia como null', () => {
    const detail = toDetail(rawMeal);
    expect(detail.tags).toEqual(['Meat', 'Casserole']);
    expect(detail.youtube).toContain('youtube.com');
    expect(detail.source).toBeNull();
    expect(detail.ingredients).toHaveLength(3);
    expect(detail.instructions).toHaveLength(3);
  });
});

describe('filtros', () => {
  const meals: MealSummary[] = [
    { id: '1', name: 'Lasanha', thumbnail: '', category: 'Pasta', area: 'Italian' },
    { id: '2', name: 'Carbonara', thumbnail: '', category: 'Pasta', area: 'Italian' },
    { id: '3', name: 'Pad Thai', thumbnail: '', category: 'Pasta', area: 'Thai' },
    { id: '4', name: 'Tiramisu', thumbnail: '', category: 'Dessert', area: 'Italian' },
  ];

  it('filtra por categoria, por origem ou pelos dois', () => {
    expect(filterMeals(meals, 'Pasta', '').map((m) => m.id)).toEqual(['1', '2', '3']);
    expect(filterMeals(meals, '', 'Italian').map((m) => m.id)).toEqual(['1', '2', '4']);
    expect(filterMeals(meals, 'Pasta', 'Thai').map((m) => m.id)).toEqual(['3']);
    expect(filterMeals(meals, '', '')).toHaveLength(4);
  });

  it('cruza duas listas pelo id e junta os dados', () => {
    const byCategory = [
      { id: '1', name: 'Lasanha', thumbnail: 'a.jpg', category: 'Pasta' },
      { id: '3', name: 'Pad Thai', thumbnail: 'b.jpg', category: 'Pasta' },
    ];
    const byArea = [
      { id: '1', name: 'Lasanha', thumbnail: 'a.jpg', area: 'Italian' },
      { id: '4', name: 'Tiramisu', thumbnail: 'c.jpg', area: 'Italian' },
    ];
    expect(intersectById(byCategory, byArea)).toEqual([
      { id: '1', name: 'Lasanha', thumbnail: 'a.jpg', category: 'Pasta', area: 'Italian' },
    ]);
    expect(intersectById(byCategory, [])).toEqual([]);
  });

  it('sabe quando existe algum filtro preenchido', () => {
    expect(hasAnyFilter({ query: '   ', category: '', area: '' })).toBe(false);
    expect(hasAnyFilter({ query: 'bolo', category: '', area: '' })).toBe(true);
    expect(hasAnyFilter({ query: '', category: '', area: 'Thai' })).toBe(true);
  });
});

describe('textos', () => {
  it('traduz categorias e origens conhecidas e mantém as desconhecidas', () => {
    expect(categoryLabel('Seafood')).toBe('Frutos do mar');
    expect(areaLabel('Italian')).toBe('Italiana');
    expect(areaLabel('Atlantis')).toBe('Atlantis');
  });

  it('usa singular e plural na contagem', () => {
    expect(resultsLabel(0)).toBe('Nenhuma receita encontrada');
    expect(resultsLabel(1)).toBe('1 receita encontrada');
    expect(resultsLabel(12)).toBe('12 receitas encontradas');
  });
});
