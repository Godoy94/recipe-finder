import { Component, input } from '@angular/core';
import { areaLabel, categoryLabel } from '../meals/meals';

@Component({
  selector: 'app-chips',
  template: `
    <div class="flex flex-wrap gap-2">
      @if (category()) {
        <span class="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-800">{{ categoryLabel(category()!) }}</span>
      }
      @if (area()) {
        <span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">{{ areaLabel(area()!) }}</span>
      }
    </div>
  `,
})
export class Chips {
  readonly category = input<string | undefined>();
  readonly area = input<string | undefined>();
  protected readonly categoryLabel = categoryLabel;
  protected readonly areaLabel = areaLabel;
}
