import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { findMeals, getMeal, listAreas, listCategories } from './api/meals'
import { RecipeCard } from './components/RecipeCard'
import { RecipeDetail } from './components/RecipeDetail'
import { SearchForm } from './components/SearchForm'
import { LoadingMessage, StatusMessage } from './components/StatusMessage'
import { useFavorites } from './hooks/useFavorites'
import { resultsLabel, type MealDetail, type MealFilters, type MealSummary } from './lib/meals'

type Tab = 'search' | 'favorites'
type SearchStatus = 'idle' | 'loading' | 'ready' | 'error'
type DetailState =
  | { status: 'closed' }
  | { status: 'loading'; summary: MealSummary }
  | { status: 'ready'; meal: MealDetail }
  | { status: 'error'; summary: MealSummary }

const emptyFilters: MealFilters = { query: '', category: '', area: '' }

export default function App() {
  const [tab, setTab] = useState<Tab>('search')
  const [filters, setFilters] = useState<MealFilters>(emptyFilters)
  const [categories, setCategories] = useState<string[]>([])
  const [areas, setAreas] = useState<string[]>([])
  const [status, setStatus] = useState<SearchStatus>('idle')
  const [results, setResults] = useState<MealSummary[]>([])
  const [detail, setDetail] = useState<DetailState>({ status: 'closed' })
  const { favorites, toggle, has } = useFavorites()

  useEffect(() => {
    // Se as listas falharem, os selects ficam só com "Todas" e a busca por nome continua funcionando.
    listCategories().then(setCategories).catch(() => setCategories([]))
    listAreas().then(setAreas).catch(() => setAreas([]))
  }, [])

  const search = useCallback(async () => {
    setStatus('loading')
    setDetail({ status: 'closed' })
    try {
      setResults(await findMeals(filters))
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [filters])

  async function openMeal(summary: MealSummary) {
    setDetail({ status: 'loading', summary })
    try {
      const meal = await getMeal(summary.id)
      setDetail(meal ? { status: 'ready', meal } : { status: 'error', summary })
    } catch {
      setDetail({ status: 'error', summary })
    }
  }

  const list = tab === 'search' ? results : favorites

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800">
      <header className="bg-gradient-to-br from-orange-500 via-orange-600 to-rose-600 px-4 pb-20 pt-10 text-white">
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-orange-100">Versão React</p>
          <h1 className="mt-1 text-4xl font-bold sm:text-5xl">Receitas à Mão 🍲</h1>
          <p className="mt-2 max-w-2xl text-orange-50">
            Procure receitas do mundo inteiro pelo nome, pela categoria ou pela origem e guarde as suas preferidas.
          </p>
        </div>
      </header>

      <main className="mx-auto -mt-12 flex max-w-5xl flex-col gap-6 px-4 pb-16">
        <nav aria-label="Seções" className="flex gap-2">
          <TabButton active={tab === 'search'} onClick={() => { setTab('search'); setDetail({ status: 'closed' }) }}>Explorar</TabButton>
          <TabButton active={tab === 'favorites'} onClick={() => { setTab('favorites'); setDetail({ status: 'closed' }) }}>
            Favoritos ({favorites.length})
          </TabButton>
        </nav>

        {tab === 'search' && (
          <SearchForm filters={filters} categories={categories} areas={areas} loading={status === 'loading'} onChange={setFilters} onSubmit={search} />
        )}

        <section aria-live="polite" className="flex flex-col gap-4">
          {detail.status === 'loading' && <LoadingMessage text={`Abrindo ${detail.summary.name}...`} />}
          {detail.status === 'error' && (
            <StatusMessage icon="😕" title="Não foi possível abrir essa receita." tone="error">
              <div className="flex justify-center gap-2">
                <button type="button" className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700" onClick={() => openMeal(detail.summary)}>Tentar novamente</button>
                <button type="button" className="rounded-lg bg-white px-4 py-2 font-semibold text-red-700 ring-1 ring-red-200" onClick={() => setDetail({ status: 'closed' })}>Voltar</button>
              </div>
            </StatusMessage>
          )}
          {detail.status === 'ready' && (
            <RecipeDetail meal={detail.meal} favorite={has(detail.meal.id)} onToggleFavorite={() => toggle(detail.meal)} onBack={() => setDetail({ status: 'closed' })} />
          )}

          {detail.status === 'closed' && tab === 'search' && (
            <>
              {status === 'idle' && (
                <StatusMessage icon="🥘" title="O que vamos cozinhar hoje?" testId="empty-state">
                  Digite um nome ou escolha uma categoria ou origem para começar. Os nomes das receitas vêm da API em inglês.
                </StatusMessage>
              )}
              {status === 'loading' && <LoadingMessage text="Buscando receitas..." />}
              {status === 'error' && (
                <StatusMessage icon="⚠️" title="Não foi possível buscar as receitas agora." tone="error">
                  <p>Verifique sua conexão.</p>
                  <button type="button" className="mt-3 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300" onClick={search}>Tentar novamente</button>
                </StatusMessage>
              )}
              {status === 'ready' && results.length === 0 && (
                <StatusMessage icon="🔎" title="Nenhuma receita encontrada.">Tente outro nome ou tire algum filtro.</StatusMessage>
              )}
              {status === 'ready' && results.length > 0 && (
                <p role="status" className="text-sm font-medium text-stone-600">{resultsLabel(results.length)}</p>
              )}
            </>
          )}

          {detail.status === 'closed' && tab === 'favorites' && favorites.length === 0 && (
            <StatusMessage icon="♡" title="Você ainda não tem favoritas." testId="no-favorites">
              Toque no coração de uma receita para guardar aqui. Elas ficam salvas neste navegador.
            </StatusMessage>
          )}

          {detail.status === 'closed' && list.length > 0 && (tab === 'favorites' || status === 'ready') && (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label={tab === 'search' ? 'Resultados da busca' : 'Receitas favoritas'}>
              {list.map((meal) => (
                <RecipeCard key={meal.id} meal={meal} favorite={has(meal.id)} onOpen={openMeal} onToggleFavorite={toggle} />
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="pb-8 text-center text-xs text-stone-500">
        Dados da <a className="underline hover:text-stone-700" href="https://www.themealdb.com/" target="_blank" rel="noreferrer">TheMealDB</a>
      </footer>
    </div>
  )
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full px-5 py-2 text-sm font-semibold shadow-sm transition focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 ${
        active ? 'bg-white text-orange-700' : 'bg-white/20 text-white hover:bg-white/30'
      }`}
    >
      {children}
    </button>
  )
}
