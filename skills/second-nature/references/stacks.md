# Second Nature in every stack

*How to wire the tokens, stylesheets, interactive modules and review tools into the stack a project already uses, from plain HTML to Flutter, and into Figma, Penpot and Sketch files.*

[systems.md](systems.md) explains the token pipeline and the DTCG format; [figma.md](figma.md) sets up a design file; [platforms/web.md](platforms/web.md), [platforms/apple.md](platforms/apple.md) and [platforms/cross-platform.md](platforms/cross-platform.md) say what good looks like on each platform. This file is the wiring: which format to generate, where the import goes, how a module mounts and unmounts, and which command checks the result. It does not choose a framework, and it does not repeat the component guidance in [components.md](components.md). Framework facts were checked against each project's documentation in December 2026; snippets that were not run here start with `/* untested */`.

## Contents

1. The same four moves in any stack
2. Choosing a token format
3. Plain HTML, CSS and Web Components
4. React, Next.js and Solid
5. Vue and Nuxt
6. Svelte and SvelteKit
7. Angular
8. Tailwind
9. Sass, Less and CSS-in-JS
10. React Native
11. Flutter
12. SwiftUI
13. Jetpack Compose
14. Figma, Penpot and Sketch
15. Auditing and improving an existing codebase
16. Checks

## 1. The same four moves in any stack

`$SN` below is the `skills/second-nature` folder of a clone. Installed from a local clone (`npm install ../second-nature`), the package is `second-nature-design`, with subpath exports such as `second-nature-design/tactile`, `second-nature-design/calendar` and `second-nature-design/tokens.css` (its `package.json`).

| Move | Web stacks | Native stacks |
| --- | --- | --- |
| 1. Tokens from one accent | `tokens.mjs <accent> --format <stack>` | `--format flutter`, `compose`, `swift`, `react-native` |
| 2. Foundation | `tokens.css`, `base.css`, `kit.css`, in that order, then the generated theme | The generated theme at the app root |
| 3. Behaviour | Call a module on mount, `destroy()` on unmount | The platform's own components, with the generated springs and durations |
| 4. Check | `sn audit`, `sn improve`, `sn figma-audit` | `sn improve <dir>`: SwiftUI, Compose, Flutter and React Native are read report-only (section 15) |

- **Every interactive module takes an element and returns `{ destroy() }`.** Call it when the element leaves, or listeners and animation frames outlive the view.
- **Import anywhere, call only in the browser.** Every module in `assets/` imports cleanly in Node (the test suite does it) and touches the DOM only when called, so server rendering is safe as long as the call sits in a mount hook.
- **Keep callbacks stable.** Recreating a calendar on every render loses focus and the half-chosen range; route `onChange` through a ref or a store.
- **Load order matters.** `base.css` and `kit.css` sit in `@layer`, so a project's unlayered styles still win (header of `kit.css`). Put the generated theme after `tokens.css`, so its `--sn-accent` replaces the default.

## 2. Choosing a token format

| Stack | `--format` | What it writes | How it was verified |
| --- | --- | --- | --- |
| Plain CSS, any framework with global CSS | `css` | Custom properties with `light-dark()`, semantic layer | Tests: names, values, contrast |
| Tailwind v4 | `tailwind` | `@theme` steps, `@theme inline` semantic names | Tests |
| Sass | `scss` | `!default` variables, light and dark maps, a `sn-theme` mixin, space, radius, type, durations, easings, spring curves | Structural test (brackets, complete maps); not compiled |
| Less | `less` | Variables, detached-ruleset maps (Less 3.5+), escaped spring curves | Structural test |
| JavaScript, CSS-in-JS | `js`, `ts` | A theme object: colours per mode, numbers for the rest, `themeFor()` | `node --check`, imported; TS imported through Node's type stripping |
| React Native | `react-native` | The same, plus `useTheme()` on `useColorScheme()` | Imported with a stubbed hook |
| Flutter | `flutter` | `SnColors` ThemeExtension, light and dark `ColorScheme`, `snTheme()`, `SnTokens` | Structural test; required `ColorScheme` roles checked; not compiled |
| Jetpack Compose | `compose` | `Color` values, `lightColorScheme`/`darkColorScheme`, `SnTheme`, `SnTokens` | Structural test; every argument checked against the Material 3 reference |
| SwiftUI | `swift` | `Color(light:dark:)` statics | Not compiled |
| Android views | `android` | `values/` and `values-night/` `colors.xml` | Tests |
| Style Dictionary | `style-dictionary --out dir` | Two configs (light, dark) and DTCG sources | Aliases resolve, built-in format names; not run through Style Dictionary |
| Tokens Studio, Penpot | `tokens-studio [--dtcg]` | Sets, `$themes`, `$metadata.tokenSetOrder` | Internal consistency; not imported |
| Figma variables | `dtcg --mode light --srgb` and `--mode dark` | One file per mode | Per [figma.md](figma.md), section 6 |

```bash
node $SN/scripts/tokens.mjs "#D11F41" --format scss > src/styles/_tokens.scss
node $SN/scripts/tokens.mjs "#D11F41" --format style-dictionary --out tokens/
node $SN/scripts/tokens.mjs --scale motion > motion.tokens.json
```

- **Native themes map the semantic layer onto Material roles:** `primary` is the accent, `onPrimary` the on-accent label, `surface` the page, `onSurface` the text, `onSurfaceVariant` the secondary text, `outline` neutral step 8 (a control known only by its border needs 3:1), and `error` the danger scale, emitted even with `--no-status` because Material requires it.
- **Non-colour scales** come from `tokens.css`: space and radius in px, type in rem (px at a 16 px root on native), durations in ms, three cubic-bezier easings, and the springs of `physics.js` as mass, stiffness and damping. Fluid display sizes stay in CSS, because `clamp()` has no native equivalent.
- `sn tokens` wraps this script; where it does not list a format yet, call the script directly.

## 3. Plain HTML, CSS and Web Components

`sn init --accent "#D11F41" --dir sn --yes` writes `tokens.css`, `base.css`, `kit.css` and `theme.css` into a folder. Copy the `.js` modules together with their imports (`tactile.js` imports `physics.js` and `feedback.js`); add `calendar.css` or `micro.css` after `kit.css` when you use them.

```html
<!-- /* untested */ -->
<link rel="stylesheet" href="/sn/tokens.css"><link rel="stylesheet" href="/sn/base.css">
<link rel="stylesheet" href="/sn/kit.css"><link rel="stylesheet" href="/sn/theme.css">
<button id="save" type="button">Save</button>
<div id="dates"></div>
<script type="module">
  import { pressable } from '/sn/tactile.js';
  import { calendarGrid } from '/sn/calendar.js';
  pressable(document.getElementById('save'));
  calendarGrid(document.getElementById('dates'), { mode: 'range', months: 2, onChange: (range) => console.log(range) });
</script>
```

**Web Components.** Custom properties inherit through shadow roots, so `tokens.css` on the page reaches every component; `base.css` and `kit.css` do not, so link them inside the shadow root or keep the markup in light DOM. Create the module in `connectedCallback` and call `destroy()` in `disconnectedCallback`.

## 4. React, Next.js and Solid

Import the CSS once at the root (in Next.js, `app/layout.tsx`, which may import global CSS). Mount modules in an effect, or in React 19 in a ref callback, which may now return a cleanup function (React 19 release notes, December 2024).

```tsx
/* untested */
'use client';
import { useEffect, useRef } from 'react';
import { pressable } from 'second-nature-design/tactile';
import { calendarGrid } from 'second-nature-design/calendar';
export function SaveButton(props: React.ComponentProps<'button'>) {
  return <button {...props} ref={(el) => { if (!el) return; const p = pressable(el); return () => p.destroy(); }} />;
}
export function DateRange({ onChange }: { onChange: (range: { start: string | null; end: string | null }) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(onChange);
  useEffect(() => { latest.current = onChange; });
  useEffect(() => {
    const cal = calendarGrid(host.current!, { mode: 'range', months: 2, onChange: (r) => latest.current(r) });
    return () => cal.destroy();
  }, []);
  return <div ref={host} />;
}
```

- `'use client'` is needed in the App Router because effects and refs run only in client components; the import itself is server-safe. Strict Mode mounts, unmounts and remounts once in development, which is what `destroy()` is for.
- **Solid** components run once: inside the component, `onMount(() => { const p = pressable(el); onCleanup(() => p.destroy()); })` with `let el!: HTMLButtonElement` and `ref={el}` on the button (untested).

## 5. Vue and Nuxt

A directive suits a module that decorates an element; a component with `onMounted` suits one that renders, such as the calendar. In `<script setup>`, a camelCase variable starting with `v` is usable as a directive (Vue documentation).

```vue
<!-- /* untested */ -->
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { pressable } from 'second-nature-design/tactile';
import { calendarGrid } from 'second-nature-design/calendar';

const handles = new WeakMap();
const vPressable = {
  mounted: (el, binding) => handles.set(el, pressable(el, binding.value)),
  unmounted: (el) => handles.get(el)?.destroy(),
};
const emit = defineEmits(['change']);
const host = ref(null);
let cal;
onMounted(() => { cal = calendarGrid(host.value, { mode: 'single', onChange: (iso) => emit('change', iso) }); });
onBeforeUnmount(() => cal?.destroy());
</script>

<template>
  <button v-pressable type="button">Save</button>
  <div ref="host" />
</template>
```

In Nuxt, list the stylesheets in `nuxt.config` (`css: ['second-nature-design/tokens.css', 'second-nature-design/base.css', 'second-nature-design/kit.css']`) and register a shared directive in a plugin with `nuxtApp.vueApp.directive('pressable', vPressable)`; its hooks never run on the server.

## 6. Svelte and SvelteKit

An action (`use:`) runs on mount and returns `destroy`, the same contract as the modules. Svelte 5.29 added attachments (`{@attach}`), which are reactive and return a cleanup function (Svelte documentation).

```svelte
<!-- /* untested */ -->
<script>
  import { pressable } from 'second-nature-design/tactile';
  import { calendarGrid } from 'second-nature-design/calendar';
  let { onchange } = $props();
  const press = (node, options) => pressable(node, options); // the returned { destroy } is the action contract
  const calendar = (node) => { const cal = calendarGrid(node, { mode: 'single', onChange: (iso) => onchange?.(iso) }); return () => cal.destroy(); };
</script>

<button type="button" use:press>Save</button>
<div {@attach calendar}></div>
```

In SvelteKit, import the stylesheets in the root `+layout.svelte`; actions and attachments run only in the browser.

## 7. Angular

Wrap a module in a standalone directive (standalone is the default from Angular 19). `afterNextRender` runs only in the browser, which keeps server rendering safe.

```ts
/* untested */
import { Directive, ElementRef, OnDestroy, afterNextRender, inject } from '@angular/core';
import { pressable } from 'second-nature-design/tactile';

@Directive({ selector: '[snPressable]' })
export class SnPressable implements OnDestroy {
  private handle?: { destroy(): void };
  private el = inject<ElementRef<HTMLElement>>(ElementRef);
  constructor() { afterNextRender(() => { this.handle = pressable(this.el.nativeElement); }); }
  ngOnDestroy() { this.handle?.destroy(); }
}
```

Add the stylesheets to `styles` in `angular.json` by path (`node_modules/second-nature-design/skills/second-nature/assets/tokens.css`, then `base.css`, `kit.css`). The improve tool has an Angular reader for `.component.ts` files.

## 8. Tailwind

Generate `--format tailwind` into a file imported after Tailwind; utilities follow (`bg-accent`, `text-text-secondary`, `border-border`). Tailwind's default spacing step is a 0.25 rem multiplier, which already lands on the 4-point scale; set radius and easing from `tokens.css` by hand, because the format writes colour only.

```css
/* untested */
@import "tailwindcss";
@import "./sn-theme.css"; /* node $SN/scripts/tokens.mjs "#D11F41" --format tailwind > sn-theme.css */
@theme { --radius-sm: 10px; --radius-md: 14px; --radius-lg: 20px; --ease-out: cubic-bezier(0.22, 1, 0.36, 1); }
```

`audit.mjs` reads class strings (`transition-all`, `h-screen`, `ease-in`, `outline-none` without a focus style), and the improve tool has a Tailwind reader.

## 9. Sass, Less and CSS-in-JS

```scss
/* untested */
@use 'tokens'; // _tokens.scss from --format scss
:root { @include tokens.sn-theme('light'); }
@media (prefers-color-scheme: dark) { :root { @include tokens.sn-theme('dark'); } }
.card { padding: tokens.$sn-space-4; border-radius: tokens.$sn-radius-md; }
```

The variables hold light values, for Sass colour functions; the mixin writes the same custom properties as the `css` format. In Less, `@import (reference) "tokens.less";` gives `@sn-space-4` and lookups such as `@sn-colors-dark[text]`; for runtime light and dark, also load the `css` format and use `var(--sn-…)`.

**CSS-in-JS.** Inside styled blocks prefer the custom properties (`background: var(--sn-bg-2)`): they follow light and dark with no re-render and add no runtime. Import the `js` or `ts` theme object only where a number must live in JavaScript, such as a chart, a canvas or a gesture threshold.

## 10. React Native

`--format react-native` writes `theme.js` with `useTheme()`; `useColorScheme()` returns `'light'`, `'dark'` or `null` (React Native documentation), and `null` falls back to light.

```tsx
/* untested */
import { Animated, View } from 'react-native';
import { useTheme } from './theme';
export function Card({ progress }: { progress: Animated.Value }) {
  const t = useTheme();
  const { stiffness, damping, mass } = t.spring.smooth; // only these three: Animated.spring rejects mixed models
  const open = () => Animated.spring(progress, { toValue: 1, stiffness, damping, mass, useNativeDriver: true }).start();
  return <View style={{ backgroundColor: t.color.surface, padding: t.space[4], borderRadius: t.radius.md }} onTouchEnd={open} />;
}
```

Reanimated's `withSpring(1, { stiffness, damping, mass })` takes the same three. Respect reduced motion with `AccessibilityInfo.isReduceMotionEnabled()` or Reanimated's `useReducedMotion()`; `audit.mjs` recognises both names.

## 11. Flutter

```dart
/* untested */
// node $SN/scripts/tokens.mjs "#D11F41" --format flutter > lib/theme/sn_tokens.dart
MaterialApp(
  theme: snTheme(Brightness.light),
  darkTheme: snTheme(Brightness.dark),
  home: Builder(builder: (context) {
    final c = Theme.of(context).extension<SnColors>()!;
    return AnimatedContainer(duration: SnTokens.durFast, curve: SnTokens.easeOut, color: c.surface,
      padding: const EdgeInsets.all(SnTokens.space4), child: Text('Plan', style: TextStyle(color: c.textSecondary)));
  }),
);
```

`SnColors` is a `ThemeExtension`, so it interpolates when the theme changes; `MaterialApp` follows the system appearance by default. `SnTokens.springSmooth` is a `SpringDescription` for `SpringSimulation`. When `MediaQuery.of(context).disableAnimations` is true, shorten or drop travel.

## 12. SwiftUI

Generate colours with `--format swift` and add `assets/SecondNature.swift` (iOS 17 and later, per its header) for the springs (`.snSmooth`, `.snSnappy`), the pressable button style (`.buttonStyle(.snPressable)`) and continuous corners. Neither file was compiled in this repository; build them in Xcode first.

```swift
/* untested */
Text("Plan")
    .foregroundStyle(Color.snTextSecondary)
    .padding(16)
    .background(Color.snSurface, in: .rect(cornerRadius: 14, style: .continuous))
    .animation(.snSmooth, value: isOpen)
```

## 13. Jetpack Compose

```kotlin
/* untested */
// node $SN/scripts/tokens.mjs "#D11F41" --format compose --package com.acme.ui.theme > SnTheme.kt
SnTheme {
    val c = LocalSnColors.current
    val scale by animateFloatAsState(if (pressed) 0.97f else 1f, animationSpec = SnTokens.springMicro(), label = "press")
    Surface(color = c.surface, shape = RoundedCornerShape(SnTokens.RadiusMd)) {
        Text("Plan", color = c.textSecondary, fontSize = SnTokens.FontSizeBody, modifier = Modifier.padding(SnTokens.Space4).scale(scale))
    }
}
```

`SnTheme` follows `isSystemInDarkTheme()` and provides both `MaterialTheme.colorScheme` and `LocalSnColors`. Springs are `spring(dampingRatio, stiffness)` with mass 1, the same parameterisation as `physics.js`.

## 14. Figma, Penpot and Sketch

| Tool | Tokens in | Audit |
| --- | --- | --- |
| Figma, native variables | `--format dtcg --mode light --srgb` and `--mode dark`, imported as two modes of one collection ([figma.md](figma.md), section 6) | `sn figma-audit design.json`, or the plugin in `integrations/figma-plugin/` |
| Figma with Tokens Studio | `--format tokens-studio`: sets `core`, `light`, `dark` and themes in the group `mode`, which Tokens Studio maps to a variable collection and its modes (Tokens Studio documentation) | As above |
| Penpot | `--format tokens-studio --dtcg`: Penpot imports DTCG files and reads sets from `$metadata.tokenSetOrder` and themes from `$themes` (Penpot, April 2026); untested in Penpot | Export and review by hand |
| Sketch | Sketch exports colour variables as tokens, but no native import was found (December 2026); a community plugin imports colours from JSON (reported). Recreate the ten semantic colours from `--format json` | Review by hand |

**Auditing a Figma file offline.** Export the file yourself and run the audit; nothing calls the API or asks for a token:

```bash
curl -H "X-Figma-Token: $FIGMA_TOKEN" "https://api.figma.com/v1/files/<file-key>" > design.json
node $SN/scripts/figma-audit.mjs design.json --variables variables.json --json > figma-report.json
node $SN/scripts/figma-audit.mjs light.tokens.json dark.tokens.json
```

It reports text contrast against the nearest solid fill behind the text, text under 12 px, tappable layers under 44 × 44 px on frames named as mobile (under 24 × 24 px breaks trust, after WCAG 2.2 SC 2.5.8), auto-layout gaps and paddings off the 4-point scale, too many font sizes, colours and radii (clustered, with proposed tokens), hard-coded fills in a file that has variables, and default layer names. The REST variables endpoint is limited to full members of Enterprise organisations (Figma REST documentation), so most teams pass the DTCG files exported from the variables panel instead. The plugin applies the same rules inside Figma, creates a "Second Nature" collection with Light and Dark modes from an accent, and binds selected fills to the nearest token; it is untested in Figma (its README).

## 15. Auditing and improving an existing codebase

| Step | Command | Reads |
| --- | --- | --- |
| Find the tells | `sn audit src` (`--strict` in CI exits 1 on "breaks trust" or "feels cheap") | CSS, SCSS, Less, HTML, JS, TS, JSX, TSX, Vue, Svelte, Astro |
| See the fixes | `sn improve src --diff` | Readers for CSS dialects, markup, JSX, Angular and Tailwind classes |
| Apply them | `sn improve src --write --yes` | The same |
| Check the design file | `sn figma-audit design.json --strict` | Figma REST JSON, REST variables, DTCG |
| Judge what no tool can | [review.md](review.md), then [rubrics.md](rubrics.md) | People |

- Run `sn audit` before and after a redesign and keep both reports: the difference is the evidence that the work changed something.
- Native code: `sn improve ios/ android/ lib/ src/` reads `.swift` (SwiftUI), `.kt` (Compose), `.dart` (Flutter) and files that import `react-native`, report-only: fixed font sizes, text scaling switched off, targets under 44 pt or 48 dp, icon-only controls without a label, colours outside the theme, animation without a Reduce Motion check, padding off the 4-point scale, each with the replacement code. `--diff` and `--write` never touch these files. Theme pairs it cannot resolve still need the contrast check by hand.
- Generated theme files are build output: regenerate them from the accent and fail CI on a diff ([systems.md](systems.md), section 5).

Sources: React 19 release notes (ref cleanup); Vue, Svelte (attachments, 5.29), Angular and Solid documentation; Tailwind v4 theme documentation; React Native `useColorScheme`; Flutter `ColorScheme` and `ThemeExtension` API; Android `androidx.compose.material3` reference; Style Dictionary predefined formats and transform groups; Tokens Studio `sd-transforms` README; Penpot blog (Kalbag, April 2026); Sketch blog and forum (reported); Figma plugin manifest, dynamic loading and variables documentation; Figma REST variables endpoints. Read in December 2026.

## 16. Checks

- [ ] The token format matches the stack (section 2), generated from one accent, and committed or built in CI.
- [ ] `tokens.css`, `base.css` and `kit.css` load in that order, with the generated theme after `tokens.css`.
- [ ] Every interactive module is created in a mount hook and its `destroy()` is called on unmount.
- [ ] No module is called during server rendering, and callbacks reach modules through a stable reference.
- [ ] Native themes provide both the platform's colour roles and the semantic extension, in light and dark.
- [ ] Springs use stiffness, damping and mass from the tokens, not hand-typed numbers.
- [ ] Reduced motion is handled with the platform's own setting in each stack.
- [ ] `sn audit src --strict` passes in CI, and `sn improve src --diff` was read before any `--write --yes`.
- [ ] Figma variables were imported from `--srgb` files, one per mode, and one alias was checked by hand.
- [ ] `sn figma-audit` on the exported file shows no "breaks trust" findings.
- [ ] Snippets copied from this file were built in the project before shipping (they are marked untested).
