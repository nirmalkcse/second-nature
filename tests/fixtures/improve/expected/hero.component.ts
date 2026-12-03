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
    .hero { padding: 20px; color: #757575; background: #ffffff; }
    .chip { transition: background-color 0.2s; }
    .chip:hover { background-color: #eeeeee; }
    .chip:focus { outline: none; }
    .chip:focus-visible {
      outline: 2px solid #000000;
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
    }
  `],
})
export class HeroComponent {
  title = 'Hello';
  select() { return 1 < 2; }
}
