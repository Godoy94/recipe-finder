# Receitas à Mão 🍲

[![CI](https://github.com/Godoy94/recipe-finder/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/recipe-finder/actions/workflows/ci.yml)

App para procurar receitas, feito **duas vezes**: uma em **Angular** e outra em **React**, com as mesmas funcionalidades e o mesmo visual. Quis praticar busca com filtros combinados, tela de detalhe e favoritos salvos no navegador, e comparar como cada framework resolve isso.

## O que o app faz

- Busca receitas pelo nome (a API é em inglês, então "chicken" funciona melhor que "frango").
- Filtra por **categoria** (sobremesa, massas, frango...) e por **origem** (italiana, japonesa, portuguesa...). Os nomes vêm da API em inglês e eu traduzi os mais comuns.
- Dá para usar só os filtros, sem digitar nada. Quando os dois filtros estão marcados, o app cruza as duas listas, porque a API só aceita um filtro por vez.
- Abre a receita com foto, lista de ingredientes com as medidas, modo de preparo em passos e link para o vídeo no YouTube quando existe.
- Favoritos com um clique no coração. Eles ficam no `localStorage`, então continuam lá quando você volta.
- Mostra carregando, nenhum resultado e erro (com botão para tentar de novo).
- Funciona no celular e dá para usar só com o teclado (labels nos campos, `aria-pressed` nos botões de favorito, foco vai para o título ao abrir uma receita).

## API utilizada

[TheMealDB](https://www.themealdb.com/api.php), gratuita. A chave `1` é a pública de testes, então não precisa configurar nada.

| Para quê | Endpoint |
| --- | --- |
| Busca por nome | `search.php?s={nome}` |
| Filtro por categoria / origem | `filter.php?c={categoria}` / `filter.php?a={origem}` |
| Detalhe da receita | `lookup.php?i={id}` |
| Listas dos selects | `list.php?c=list` / `list.php?a=list` |

A resposta da API é meio crua (os ingredientes vêm em 20 campos separados, `strIngredient1` até `strIngredient20`, muitos vazios). Essa conversão fica numa camada própria, com testes, e é o mesmo código nas duas versões.

## Tecnologias

| Pasta | Stack |
| --- | --- |
| [`angular/`](angular) | Angular 22 (standalone components, signals, novo control flow), HttpClient + RxJS, Tailwind CSS 4, testes com Vitest e `HttpTestingController` |
| [`react/`](react) | React 19, Vite, TypeScript, Tailwind CSS 4, `fetch`, testes com Vitest e React Testing Library, lint com oxlint |

## Como rodar

Precisa do [Node.js](https://nodejs.org/) 22 ou 24 (o CI usa o 24).

### Angular

```bash
cd angular
npm install
npm start        # http://localhost:4200
npm test         # roda os testes uma vez
npm run build    # gera dist/angular/browser
```

### React

```bash
cd react
npm install
npm run dev      # http://localhost:5173
npm test
npm run lint
npm run build    # gera dist/
```

## Estrutura

```
recipe-finder/
├── angular/src/app/
│   ├── app.ts / app.html          # tela principal, abas, busca e estados
│   ├── components/                # card, detalhe, botão de favorito, etiquetas
│   └── meals/
│       ├── meals.ts               # conversão da API, filtros e traduções
│       ├── favorites.ts           # leitura e gravação dos favoritos
│       ├── meal.service.ts        # chamadas HTTP
│       └── favorites.store.ts     # favoritos com signal
├── react/src/
│   ├── App.tsx
│   ├── api/meals.ts               # chamadas fetch
│   ├── components/
│   ├── hooks/useFavorites.ts
│   └── lib/                       # mesmo meals.ts e favorites.ts do Angular
└── .github/workflows/ci.yml       # testes e build das duas versões
```

## Testes

Nenhum teste depende da internet, a API é sempre mockada.

- **Regras compartilhadas** (`meals` e `favorites`): conversão dos ingredientes e do modo de preparo, filtros, cruzamento das listas, traduções, JSON quebrado no `localStorage` e storage que recusa gravação.
- **Angular**: o serviço é testado com `HttpTestingController` (parâmetros, `meals: null`, erro HTTP, cruzamento de filtros) e a tela com um serviço falso.
- **React**: a camada de API com `fetch` mockado e a tela com React Testing Library e `user-event`.

Os testes de tela cobrem os mesmos cenários nas duas versões: estado inicial, busca, filtro só por categoria, nenhum resultado, erro com nova tentativa, abrir e fechar a receita, erro no detalhe e favoritos persistindo.

## Licença

[MIT](LICENSE) © Gustavo Godoy Domingues
