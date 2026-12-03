import { Component } from '@angular/core';

@Component({
  selector: 'app-hero',
  template: `
    <section class="hero">
      <h1 class="text-gray-300">{{ title }}</h1>
      <span class="chip" (click)="select()">New</span>
    </section>
  `,
  styles: [`
    .hero { padding: 21px; color: #a1a1a1; background: #ffffff; }
    .chip { transition: all 0.2s; }
    .chip:hover { background-color: #eeeeee; }
    .chip:focus { outline: none; }
  `],
})
export class HeroComponent {
  title = 'Hello';
  select() { return 1 < 2; }
}
