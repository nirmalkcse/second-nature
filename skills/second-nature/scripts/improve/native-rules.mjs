/**
 * second-nature · improve/native-rules.mjs
 *
 * Rules for the report-only native readers (native.mjs): SwiftUI, Jetpack Compose, Flutter and
 * React Native. They read doc.platform and doc.facts, never edit, and print the exact replacement
 * code in each suggestion. Each finding names the platform guide that explains it (finding.ref); the
 * rule's own ref is the accessibility chapter on native platforms. The shared rules (contrast,
 * small-text, scatter, off-scale-spacing on React Native style objects) run on the same docs.
 *
 * Platform numbers, verified December 2026:
 *   Apple HIG, Accessibility: controls 44 × 44 pt by default, 28 × 28 pt minimum (iOS, iPadOS);
 *     text 17 pt default, 11 pt minimum; "Reduce Motion" should reduce automatic and repeating motion.
 *   Apple HIG, Typography: Dynamic Type sizes at Large: Large Title 34, Title 1 28, Title 2 22,
 *     Title 3 20, Headline 17, Body 17, Callout 16, Subhead 15, Footnote 13, Caption 1 12, Caption 2 11 pt.
 *   SwiftUI: Font.custom(_:size:) scales with Body; custom(_:fixedSize:) "does not scale with Dynamic
 *     Type"; EnvironmentValues.accessibilityReduceMotion.
 *   Android developers, accessibility: touch targets at least 48 × 48 dp; contentDescription for Icon
 *     and Image; Modifier.minimumInteractiveComponentSize() reserves 48 dp.
 *   Material 3 type scale (androidx TypeScaleTokens): display 57/45/36, headline 32/28/24,
 *     title 22/16/14, body 16/14/12, label 14/12/11 sp.
 *   Flutter: kMinInteractiveDimension = 48.0 and "All tappable targets should be at least 48x48";
 *     TextScaler.noScaling, TextScaler.linear, TextScaler.clamp(maxScaleFactor:); Icon.semanticLabel.
 *   React Native: Text allowFontScaling (default true), maxFontSizeMultiplier; accessibilityLabel,
 *     accessibilityRole; hitSlop; AccessibilityInfo.isReduceMotionEnabled().
 */

const ref = (file, section) => ({ file, section });
const NATIVE = ref('references/accessibility.md', '14. Native platforms and games');
export const PLATFORM_REF = {
  swiftui: ref('references/platforms/apple.md', '3. Pillar → API'),
  compose: ref('references/platforms/cross-platform.md', '4. Android and Jetpack Compose'),
  flutter: ref('references/platforms/cross-platform.md', '3. Flutter'),
  'react-native': ref('references/platforms/cross-platform.md', '2. React Native and Expo'),
};
const facts = (doc, kind) => (doc.platform && doc.facts ? doc.facts.filter((f) => f.kind === kind) : []);
const fmt = (n) => String(Math.round(n * 100) / 100);

/** Apple text styles at the Large setting, in pt (Apple HIG, Typography). */
export const IOS_STYLES = [['largeTitle', 34], ['title', 28], ['title2', 22], ['title3', 20], ['body', 17], ['headline', 17], ['callout', 16], ['subheadline', 15], ['footnote', 13], ['caption', 12], ['caption2', 11]];
/** Material 3 type scale in sp (androidx TypeScaleTokens), in order of preference on a tie. */
export const M3_STYLES = [['bodyLarge', 16], ['bodyMedium', 14], ['bodySmall', 12], ['titleLarge', 22], ['titleMedium', 16], ['titleSmall', 14], ['labelLarge', 14], ['labelMedium', 12], ['labelSmall', 11], ['headlineLarge', 32], ['headlineMedium', 28], ['headlineSmall', 24], ['displayLarge', 57], ['displayMedium', 45], ['displaySmall', 36]];

/** The nearest text style to a size; `bold` prefers Headline over Body at 17 pt. */
export function nearestStyle(size, styles, bold = false) {
  let best = styles[0];
  for (const s of styles) if (Math.abs(s[1] - size) < Math.abs(best[1] - size)) best = s;
  if (bold && best[0] === 'body') best = ['headline', 17];
  return { name: best[0], size: best[1], exact: best[1] === size };
}

/** SwiftUI: the text-style replacement for .system(size:) or .custom(_, fixedSize:). */
function swiftFont(f) {
  const bold = /semibold|bold|heavy|black/.test(f.weight || '');
  const s = nearestStyle(f.size, IOS_STYLES, bold);
  const weight = f.weight && !(s.name === 'headline' && f.weight === '.semibold') ? `.weight(${f.weight})` : '';
  if (f.api === 'custom-fixed') return { code: `.font(.custom(${f.family}, size: ${fmt(f.size)}, relativeTo: .${s.name}))`, s };
  if (f.design) return { code: `.font(.system(.${s.name}, design: ${f.design})${weight})`, s };
  return { code: `.font(.${s.name}${weight})`, s };
}

/** A hex colour (#rrggbb) written as the platform writes a literal colour. */
export function nativeColor(platform, hex) {
  const h = String(hex).replace('#', '').toLowerCase();
  if (!/^[0-9a-f]{6}$/.test(h)) return hex;
  const ch = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  if (platform === 'swiftui') return `Color(red: ${ch.map((v) => String(Math.round((v / 255) * 1000) / 1000)).join(', green: ').replace(/, green: ([\d.]+)$/, ', blue: $1')})`;
  if (platform === 'compose' || platform === 'flutter') return `Color(0xFF${h.toUpperCase()})`;
  return `'#${h}'`;
}

const MIN = { swiftui: 44, compose: 48, flutter: 48, 'react-native': 48 };
const UNIT = { swiftui: 'pt', compose: 'dp', flutter: 'logical px', 'react-native': 'dp' };

export const NATIVE_RULES = [
  {
    id: 'native-text-scaling',
    severity: 'trust',
    title: 'Text that cannot follow the system text size',
    why: 'People who set larger text get none: Apple asks for text that can grow to at least 200 per cent (Apple HIG, Accessibility), Android sizes text in sp so it follows the font-size setting, and React Native and Flutter scale by default unless the code turns it off.',
    ref: NATIVE,
    fixes: 'none',
    check(doc, ctx, emit) {
      for (const f of facts(doc, 'font')) {
        if (f.scales) continue;
        const where = PLATFORM_REF[doc.platform];
        if (doc.platform === 'swiftui') {
          const { code, s } = swiftFont(f);
          emit({ line: f.line, ref: where, message: `${f.text.trim()} is a fixed ${fmt(f.size)} pt that ignores Dynamic Type`, suggestion: `${f.text.trim()} → ${code} (${s.name} is ${s.size} pt at the default size and scales${s.exact ? '' : '; nearest style'}). For a size between styles keep the number with @ScaledMetric(relativeTo: .${s.name}).` });
        } else if (doc.platform === 'compose') {
          const sp = f.size === null ? null : `${fmt(f.size)}.sp`;
          emit({ line: f.line, ref: where, message: `${f.text} sets text in dp, which does not follow the system font size`, suggestion: sp ? `fontSize = ${f.valueText} → fontSize = ${sp}, or better style = MaterialTheme.typography.${nearestStyle(f.size, M3_STYLES).name}.` : 'Use an sp size, or a MaterialTheme.typography style.' });
        }
      }
      for (const f of facts(doc, 'text-scale')) {
        const where = PLATFORM_REF[doc.platform];
        const blocked = f.max <= 1;
        const severity = blocked ? 'trust' : f.max < 2 ? 'cheap' : null;
        if (!severity) continue;
        let suggestion;
        if (doc.platform === 'flutter') {
          suggestion = blocked
            ? `Remove ${f.text}: let MediaQuery.textScalerOf(context) apply. Where a layout truly cannot grow, fix the layout (wrap, scroll, or a smaller fixed element), not the text.`
            : `${f.text} → raise maxScaleFactor to 2.0 or more, or remove the clamp (Apple asks for at least 200 per cent).`;
        } else {
          suggestion = blocked
            ? `Remove ${f.api === 'allowFontScaling' ? 'allowFontScaling={false}' : f.text}: allowFontScaling is true by default. If one label truly cannot grow, cap it with maxFontSizeMultiplier={2} instead.`
            : `${f.text} → maxFontSizeMultiplier={2} or more (Apple asks for text that can reach 200 per cent).`;
        }
        emit({ line: f.line, ref: where, severity, message: `${f.text} ${blocked ? 'switches text scaling off' : `caps text at ${fmt(f.max * 100)} per cent`}`, suggestion });
      }
    },
  },
  {
    id: 'native-type-scale',
    severity: 'polish',
    title: 'Font size set outside the platform type scale',
    why: 'A literal size outside the theme drifts from the type scale and cannot change in one place; Material 3 defines 15 roles from 11 to 57 sp (androidx TypeScaleTokens), and Flutter\'s TextTheme uses the same role names.',
    ref: NATIVE,
    fixes: 'none',
    check(doc, ctx, emit) {
      if (doc.platform !== 'compose' && doc.platform !== 'flutter') return;
      for (const f of facts(doc, 'font')) {
        if (!f.scales || f.theme) continue;
        const s = nearestStyle(f.size, M3_STYLES);
        const u = doc.platform === 'compose' ? ' sp' : '';
        const role = doc.platform === 'compose' ? `style = MaterialTheme.typography.${s.name}` : `style: Theme.of(context).textTheme.${s.name}`;
        emit({
          line: f.line,
          ref: PLATFORM_REF[doc.platform],
          message: `${f.text.trim()} ${s.exact ? `repeats ${s.name} (${s.size}${u}) as a literal` : `is not on the Material 3 type scale (nearest: ${s.name}, ${s.size}${u})`}`,
          suggestion: `${f.text.trim()} → ${role}${doc.platform === 'flutter' ? ' (with ?.copyWith(…) for colour or weight)' : ' (with .copy(…) for colour or weight)'}.`,
        });
      }
    },
  },
  {
    id: 'native-hardcoded-color',
    severity: 'polish',
    title: 'A literal colour where the theme or an asset colour belongs',
    why: 'A colour written as numbers in a view ignores dark mode, increased contrast and every later palette change; semantic and asset colours adapt (Apple HIG semantic colours; Material colour roles).',
    ref: NATIVE,
    fixes: 'none',
    check(doc, ctx, emit) {
      for (const f of facts(doc, 'color')) {
        if (f.theme) continue;
        const by = {
          swiftui: `${f.text} → a named asset colour with light and dark variants, Color("BrandAccent"), or a semantic style: .foregroundStyle(.primary / .secondary), Color(.systemBackground), .tint.`,
          compose: `${f.text} → MaterialTheme.colorScheme.primary (or onSurface, surfaceVariant…), with the literal moved into lightColorScheme()/darkColorScheme().`,
          flutter: `${f.text} → Theme.of(context).colorScheme.primary (or onSurface, surfaceContainer…), with the literal moved into the ColorScheme or a ThemeExtension.`,
        };
        if (!by[doc.platform]) continue;
        emit({ line: f.line, ref: PLATFORM_REF[doc.platform], message: `${f.text} (${f.hex}) is written in the view, not taken from the theme`, suggestion: by[doc.platform] });
      }
    },
  },
  {
    id: 'native-touch-target',
    severity: 'cheap',
    title: 'Tap target below the platform minimum',
    why: 'Small targets are missed and mis-tapped. Apple: 44 × 44 pt by default and never under 28 × 28 pt (Apple HIG, Accessibility); Android and Flutter: at least 48 × 48 dp (Android developers; Flutter kMinInteractiveDimension 48.0).',
    ref: NATIVE,
    fixes: 'none',
    check(doc, ctx, emit) {
      for (const f of facts(doc, 'target')) {
        const min = doc.platform === 'react-native' ? 44 : MIN[doc.platform]; // React Native: under Apple's 44 is cheap, 44 to 47 misses only Android's 48
        const floor = doc.platform === 'swiftui' ? 28 : 24;
        const size = f.size;
        if (size >= min) {
          if (doc.platform === 'react-native' && size < 48 && size >= 44) emit({ line: f.line, ref: PLATFORM_REF[doc.platform], severity: 'polish', message: `<${f.tag}> hit area is ${fmt(size)} dp: Apple's 44 pt, but under Android's 48 dp`, suggestion: `Add ${Math.ceil((48 - size) / 2)} to hitSlop on each side so Android gets 48 dp too.` });
          continue;
        }
        const severity = size < floor ? 'trust' : 'cheap';
        const u = UNIT[doc.platform];
        let suggestion;
        if (doc.platform === 'swiftui') suggestion = `Keep the drawn size and grow the hit area: .frame(minWidth: 44, minHeight: 44).contentShape(Rectangle()) on the button's label.`;
        else if (doc.platform === 'compose') suggestion = `Put .minimumInteractiveComponentSize() before the size modifier (Modifier.minimumInteractiveComponentSize().size(${fmt(size)}.dp)), or use .sizeIn(minWidth = 48.dp, minHeight = 48.dp). Compose extends a small clickable's touch area, but without reserved space neighbouring targets overlap.`;
        else if (doc.platform === 'flutter') suggestion = `Make the box at least kMinInteractiveDimension (48): SizedBox(width: 48, height: 48), or keep the visual and wrap it in ConstrainedBox(constraints: BoxConstraints(minWidth: 48, minHeight: 48)).`;
        else suggestion = `hitSlop={${Math.ceil((48 - (f.visible ?? size)) / 2)}} (${fmt(f.visible ?? size)} + 2 × ${Math.ceil((48 - (f.visible ?? size)) / 2)} ≥ 48 dp, which also covers Apple's 44 pt), or minWidth: 48, minHeight: 48 in its style. hitSlop cannot reach past the parent's bounds.`;
        emit({ line: f.line, ref: PLATFORM_REF[doc.platform], severity, message: `${f.tag} hit area is ${fmt(size)} ${u}${f.slop ? ' including hitSlop' : ''}, under ${min} ${u}${severity === 'trust' ? ` (and under ${floor})` : ''}`, suggestion });
      }
    },
  },
  {
    id: 'native-missing-label',
    severity: 'trust',
    title: 'Image-only control or image without a spoken label',
    why: 'A screen reader has no words to announce: Compose needs a contentDescription on a meaningful Icon or Image (Android developers), Flutter a semanticLabel or Semantics label, React Native an accessibilityLabel when a touchable has no Text, and a SwiftUI button whose label is only an image needs .accessibilityLabel.',
    ref: NATIVE,
    fixes: 'none',
    check(doc, ctx, emit) {
      for (const f of facts(doc, 'label')) {
        if (f.labelled) continue;
        const by = {
          swiftui: `Add .accessibilityLabel("Close") to the button (words for what it does), or use Button("Close", systemImage: "xmark", action: …) with .labelStyle(.iconOnly).`,
          compose: `Give the Icon a description of the action: contentDescription = stringResource(R.string.close). Keep null only when a Text in the same clickable already names it.`,
          flutter: f.standalone ? `Add semanticLabel: 'What the image shows' to ${f.tag}, or excludeFromSemantics: true if it is decorative.` : f.tag === 'IconButton' ? `Add tooltip: 'Close' to the IconButton (shown on long press), or semanticLabel: 'Close' on its Icon.` : `Wrap it in Semantics(label: 'Close', button: true, child: …), or add semanticLabel to the Icon.`,
          'react-native': `Add accessibilityLabel="Close" (words for what it does) to the ${f.tag}; a touchable is named only from its Text children.`,
        };
        emit({ line: f.line, ref: PLATFORM_REF[doc.platform], message: f.standalone ? `${f.tag} has no semanticLabel and is not excluded from semantics` : `${f.tag} contains only ${f.content === 'unknown' ? 'non-text content' : `an ${f.content === 'image' ? 'image' : 'icon'}`} and has no label`, suggestion: by[doc.platform] });
      }
    },
  },
  {
    id: 'native-missing-role',
    severity: 'cheap',
    title: 'Touchable without an accessibility role',
    why: 'Without accessibilityRole (or role) a screen reader announces the label but not that it is a button, so people do not know it can be pressed (React Native accessibility documentation).',
    ref: NATIVE,
    fixes: 'none',
    check(doc, ctx, emit) {
      for (const f of facts(doc, 'role')) emit({ line: f.line, ref: PLATFORM_REF[doc.platform], message: `<${f.tag}> has no accessibilityRole`, suggestion: `Add accessibilityRole="button" (or "link" for a URL that opens in the browser, "imagebutton" for an image that acts as a button).` });
    },
  },
  {
    id: 'native-reduced-motion',
    severity: 'trust',
    title: 'Animation that ignores Reduce Motion',
    why: 'Motion can make some people dizzy or nauseous; when Reduce Motion is on, Apple asks apps to cut automatic and repeating animation, zooming and scaling, and to replace slides with fades (Apple HIG, Accessibility).',
    ref: NATIVE,
    fixes: 'none',
    check(doc, ctx, emit) {
      if (doc.signals.has('reduced-motion')) return;
      const moving = facts(doc, 'motion');
      if (!moving.length) return;
      const f = moving[0];
      const by = {
        swiftui: 'Read @Environment(\\.accessibilityReduceMotion) private var reduceMotion, then withAnimation(reduceMotion ? nil : .spring()) { … } and .transition(reduceMotion ? .opacity : .move(edge: .bottom)).',
        'react-native': 'Read AccessibilityInfo.isReduceMotionEnabled() (and listen for reduceMotionChanged), then skip the animation or use a short opacity fade; Reanimated also offers useReducedMotion().',
      };
      if (!by[doc.platform]) return;
      emit({ line: f.line, ref: PLATFORM_REF[doc.platform], message: `${moving.length} animation call${moving.length === 1 ? '' : 's'} (first: ${f.api}) and no Reduce Motion check in this file`, suggestion: by[doc.platform] });
    },
  },
  {
    id: 'native-off-scale-spacing',
    severity: 'polish',
    title: 'Padding or gap off the 4-point scale',
    why: 'Gaps that are almost equal read as mistakes, and grouping only works when the steps are clearly different; 4 pt / 4 dp steps are the common grid on both platforms (convention).',
    ref: NATIVE,
    fixes: 'none',
    check(doc, ctx, emit) {
      for (const f of facts(doc, 'spacing')) {
        const v = f.value;
        if (v <= 2 || v % 4 === 0) continue;
        const near = Math.round(v / 4) * 4 || 4;
        const swap = (n) => `${f.text.slice(0, f.numStart)}${n}${f.text.slice(f.numEnd)}`;
        const call = f.call.includes(f.text) ? f.call : f.text;
        const fixed = call.replace(f.text, swap(near));
        emit({ line: f.line, ref: PLATFORM_REF[doc.platform], message: `${call} is off the 4-point scale`, suggestion: `${call} → ${fixed}${Math.abs(near - v) > Math.max(1, v * 0.06) ? ` (or ${call.replace(f.text, swap(near === Math.floor(v / 4) * 4 ? near + 4 : near - 4))}: choose by grouping)` : ''}.` });
      }
    },
  },
];
