import { Component, ElementRef, effect, input, output, viewChild } from '@angular/core';
import { MealDetail } from '../meals/meals';
import { Chips } from './chips';
import { FavoriteButton } from './favorite-button';

@Component({
  selector: 'app-recipe-detail',
  imports: [Chips, FavoriteButton],
  template: `
    <article class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200" aria-labelledby="titulo-receita">
      <div class="grid md:grid-cols-[2fr_3fr]">
        <img [src]="meal().thumbnail" [alt]="'Foto do prato ' + meal().name" class="h-64 w-full object-cover md:h-full" />
        <div class="flex flex-col gap-4 p-6">
          <button type="button" (click)="back.emit()" class="self-start rounded-lg px-2 py-1 text-sm font-semibold text-orange-700 hover:bg-orange-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300">
            ← Voltar para a lista
          </button>
          <h2 #title id="titulo-receita" tabindex="-1" class="text-3xl font-bold text-stone-900 focus:outline-none">{{ meal().name }}</h2>
          <app-chips [category]="meal().category" [area]="meal().area" />
          @if (meal().tags.length > 0) {
            <p class="text-sm text-stone-500">Tags: {{ meal().tags.join(', ') }}</p>
          }
          <div class="flex flex-wrap gap-2">
            <app-favorite-button [name]="meal().name" [active]="favorite()" [withText]="true" (toggled)="toggleFavorite.emit()" />
            @if (meal().youtube; as youtube) {
              <a [href]="youtube" target="_blank" rel="noreferrer" class="inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">
                ▶ Ver vídeo
              </a>
            }
            @if (meal().source; as source) {
              <a [href]="source" target="_blank" rel="noreferrer" class="inline-flex items-center rounded-full bg-stone-100 px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-300">
                Fonte original
              </a>
            }
          </div>
        </div>
      </div>
      <div class="grid gap-8 border-t border-stone-100 p-6 md:grid-cols-[2fr_3fr]">
        <section aria-labelledby="titulo-ingredientes">
          <h3 id="titulo-ingredientes" class="mb-3 text-lg font-semibold text-stone-900">Ingredientes ({{ meal().ingredients.length }})</h3>
          <ul class="divide-y divide-stone-100" data-testid="ingredients">
            @for (item of meal().ingredients; track $index) {
              <li class="flex justify-between gap-4 py-2 text-sm">
                <span class="font-medium text-stone-800">{{ item.name }}</span>
                <span class="text-right text-stone-500">{{ item.measure }}</span>
              </li>
            }
          </ul>
        </section>
        <section aria-labelledby="titulo-preparo">
          <h3 id="titulo-preparo" class="mb-3 text-lg font-semibold text-stone-900">Modo de preparo</h3>
          <ol class="flex flex-col gap-3" data-testid="steps">
            @for (step of meal().instructions; track $index) {
              <li class="flex gap-3 text-sm leading-relaxed text-stone-700">
                <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700" aria-hidden="true">{{ $index + 1 }}</span>
                <span>{{ step }}</span>
              </li>
            }
          </ol>
        </section>
      </div>
    </article>
  `,
})
export class RecipeDetail {
  readonly meal = input.required<MealDetail>();
  readonly favorite = input(false);
  readonly toggleFavorite = output<void>();
  readonly back = output<void>();

  private readonly title = viewChild.required<ElementRef<HTMLHeadingElement>>('title');

  constructor() {
    // Leva o foco para o título quando a receita abre (ajuda quem usa leitor de tela/teclado).
    effect(() => {
      this.meal();
      this.title().nativeElement.focus();
    });
  }
}
