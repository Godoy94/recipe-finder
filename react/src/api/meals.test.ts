import { filterByArea, findMeals, getMeal, listCategories, searchByName } from './meals'

const fetchMock = vi.fn()

function reply(body: unknown, ok = true, status = 200) {
  return Promise.resolve({ ok, status, json: () => Promise.resolve(body) })
}

function calledUrl(call = 0): URL {
  return fetchMock.mock.calls[call][0] as URL
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('api da TheMealDB', () => {
  it('busca pelo nome com o parâmetro codificado', async () => {
    fetchMock.mockReturnValue(reply({ meals: [{ idMeal: '1', strMeal: 'Arrabiata', strMealThumb: 'a.jpg', strCategory: 'Pasta', strArea: 'Italian' }] }))
    const meals = await searchByName('penne arrabiata')
    expect(calledUrl().href).toBe('https://www.themealdb.com/api/json/v1/1/search.php?s=penne+arrabiata')
    expect(meals).toEqual([{ id: '1', name: 'Arrabiata', thumbnail: 'a.jpg', category: 'Pasta', area: 'Italian' }])
  })

  it('devolve lista vazia quando a API manda meals: null', async () => {
    fetchMock.mockReturnValue(reply({ meals: null }))
    await expect(searchByName('xyz')).resolves.toEqual([])
  })

  it('lança erro quando a resposta não é ok', async () => {
    fetchMock.mockReturnValue(reply({}, false, 500))
    await expect(searchByName('bolo')).rejects.toThrow('500')
  })

  it('preenche a origem nos resultados do filtro por área', async () => {
    fetchMock.mockReturnValue(reply({ meals: [{ idMeal: '7', strMeal: 'Feijoada', strMealThumb: 'f.jpg' }] }))
    const meals = await filterByArea('Portuguese')
    expect(calledUrl().searchParams.get('a')).toBe('Portuguese')
    expect(meals[0].area).toBe('Portuguese')
  })

  it('com nome e filtros, busca por nome e filtra no cliente', async () => {
    fetchMock.mockReturnValue(
      reply({
        meals: [
          { idMeal: '1', strMeal: 'Chicken Curry', strMealThumb: '', strCategory: 'Chicken', strArea: 'Indian' },
          { idMeal: '2', strMeal: 'Chicken Alfredo', strMealThumb: '', strCategory: 'Chicken', strArea: 'Italian' },
        ],
      }),
    )
    const meals = await findMeals({ query: ' chicken ', category: 'Chicken', area: 'Italian' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(meals.map((m) => m.name)).toEqual(['Chicken Alfredo'])
  })

  it('sem nome e com os dois filtros, cruza as duas listas', async () => {
    fetchMock.mockImplementation((url: URL) =>
      url.searchParams.has('c')
        ? reply({ meals: [{ idMeal: '1', strMeal: 'A', strMealThumb: '' }, { idMeal: '2', strMeal: 'B', strMealThumb: '' }] })
        : reply({ meals: [{ idMeal: '2', strMeal: 'B', strMealThumb: '' }, { idMeal: '3', strMeal: 'C', strMealThumb: '' }] }),
    )
    const meals = await findMeals({ query: '', category: 'Dessert', area: 'French' })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(meals).toEqual([{ id: '2', name: 'B', thumbnail: '', category: 'Dessert', area: 'French' }])
  })

  it('não chama a API quando não há nenhum filtro', async () => {
    await expect(findMeals({ query: '  ', category: '', area: '' })).resolves.toEqual([])
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('carrega o detalhe ou null quando o id não existe', async () => {
    fetchMock.mockReturnValueOnce(reply({ meals: [{ idMeal: '9', strMeal: 'Pudim', strMealThumb: '', strInstructions: 'Misture.\nAsse.', strIngredient1: 'Leite', strMeasure1: '1 l' }] }))
    const meal = await getMeal('9')
    expect(calledUrl().searchParams.get('i')).toBe('9')
    expect(meal?.instructions).toEqual(['Misture.', 'Asse.'])
    expect(meal?.ingredients).toEqual([{ name: 'Leite', measure: '1 l' }])

    fetchMock.mockReturnValueOnce(reply({ meals: null }))
    await expect(getMeal('0')).resolves.toBeNull()
  })

  it('lista as categorias', async () => {
    fetchMock.mockReturnValue(reply({ meals: [{ strCategory: 'Beef' }, { strCategory: 'Dessert' }] }))
    await expect(listCategories()).resolves.toEqual(['Beef', 'Dessert'])
  })
})
