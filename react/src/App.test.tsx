import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import * as api from './api/meals'
import { FAVORITES_KEY } from './lib/favorites'
import type { MealDetail, MealSummary } from './lib/meals'

vi.mock('./api/meals')

const mocked = vi.mocked(api)

const lasanha: MealSummary = { id: '1', name: 'Lasagne', thumbnail: 'l.jpg', category: 'Pasta', area: 'Italian' }
const tiramisu: MealSummary = { id: '2', name: 'Tiramisu', thumbnail: 't.jpg', category: 'Dessert', area: 'Italian' }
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
}

beforeEach(() => {
  localStorage.clear()
  vi.resetAllMocks()
  mocked.listCategories.mockResolvedValue(['Pasta', 'Dessert'])
  mocked.listAreas.mockResolvedValue(['Italian', 'French'])
})

async function searchFor(text: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Nome da receita'), text)
  await user.click(screen.getByRole('button', { name: 'Buscar' }))
  return user
}

describe('App', () => {
  it('mostra o estado inicial com o botão desabilitado', async () => {
    render(<App />)
    expect(screen.getByTestId('empty-state')).toHaveTextContent('O que vamos cozinhar hoje?')
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeDisabled()
    expect(await screen.findByRole('option', { name: 'Massas' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Italiana' })).toBeInTheDocument()
  })

  it('busca pelo nome e mostra os cards com a contagem', async () => {
    mocked.findMeals.mockResolvedValue([lasanha, tiramisu])
    render(<App />)
    await searchFor('la')

    expect(await screen.findByText('2 receitas encontradas')).toBeInTheDocument()
    expect(screen.getAllByTestId('recipe-card')).toHaveLength(2)
    expect(mocked.findMeals).toHaveBeenCalledWith({ query: 'la', category: '', area: '' })
  })

  it('permite buscar só por categoria', async () => {
    mocked.findMeals.mockResolvedValue([tiramisu])
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('option', { name: 'Sobremesa' })
    await user.selectOptions(screen.getByLabelText('Categoria'), 'Dessert')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findByText('1 receita encontrada')).toBeInTheDocument()
    expect(mocked.findMeals).toHaveBeenCalledWith({ query: '', category: 'Dessert', area: '' })
  })

  it('avisa quando não encontra nada', async () => {
    mocked.findMeals.mockResolvedValue([])
    render(<App />)
    await searchFor('xyz')
    expect(await screen.findByText('Nenhuma receita encontrada.')).toBeInTheDocument()
  })

  it('mostra erro e deixa tentar de novo', async () => {
    mocked.findMeals.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([lasanha])
    render(<App />)
    const user = await searchFor('lasagne')

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível buscar as receitas agora.')
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByText('1 receita encontrada')).toBeInTheDocument()
  })

  it('abre a receita com ingredientes e modo de preparo e volta para a lista', async () => {
    mocked.findMeals.mockResolvedValue([lasanha])
    mocked.getMeal.mockResolvedValue(lasanhaDetail)
    render(<App />)
    const user = await searchFor('lasagne')

    await user.click(await screen.findByRole('button', { name: /Ver receita/ }))
    expect(await screen.findByRole('heading', { level: 2, name: 'Lasagne' })).toHaveFocus()
    expect(within(screen.getByTestId('ingredients')).getAllByRole('listitem')).toHaveLength(2)
    expect(within(screen.getByTestId('steps')).getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByRole('link', { name: /Ver vídeo/ })).toHaveAttribute('href', lasanhaDetail.youtube)

    await user.click(screen.getByRole('button', { name: /Voltar para a lista/ }))
    expect(screen.getAllByTestId('recipe-card')).toHaveLength(1)
  })

  it('mostra erro quando o detalhe não carrega', async () => {
    mocked.findMeals.mockResolvedValue([lasanha])
    mocked.getMeal.mockRejectedValue(new Error('500'))
    render(<App />)
    const user = await searchFor('lasagne')
    await user.click(await screen.findByRole('button', { name: /Ver receita/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível abrir essa receita.')
  })

  it('favorita, salva no localStorage e lista na aba Favoritos', async () => {
    mocked.findMeals.mockResolvedValue([lasanha, tiramisu])
    render(<App />)
    const user = await searchFor('a')

    await user.click(await screen.findByRole('button', { name: 'Favoritar Tiramisu' }))
    expect(screen.getByRole('button', { name: 'Remover Tiramisu dos favoritos' })).toHaveAttribute('aria-pressed', 'true')
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY)!)).toEqual([tiramisu])

    await user.click(screen.getByRole('button', { name: 'Favoritos (1)' }))
    const cards = screen.getAllByTestId('recipe-card')
    expect(cards).toHaveLength(1)
    expect(cards[0]).toHaveTextContent('Tiramisu')

    await user.click(screen.getByRole('button', { name: 'Remover Tiramisu dos favoritos' }))
    expect(screen.getByTestId('no-favorites')).toBeInTheDocument()
  })

  it('carrega os favoritos salvos ao abrir', async () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([lasanha]))
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Favoritos (1)' }))
    expect(screen.getByText('Lasagne')).toBeInTheDocument()
  })
})
