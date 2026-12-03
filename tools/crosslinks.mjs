#!/usr/bin/env node
/**
 * Adds or refreshes the "Goes further" line in each reference: links to the guides that take
 * its subject deeper. The line sits just above "## Contents" and is replaced on every run,
 * so edit the table here, not the files.
 *
 *   node tools/crosslinks.mjs [file …]      with no arguments, every file in the table
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const refs = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'second-nature', 'references');

/** file → [[target, what it adds], …]. Paths are relative to references/. */
const LINKS = {
  'simplicity.md': [['disclosure.md', 'what to show first, and how people find the rest'], ['effort.md', 'counting and cutting what a design asks'], ['writing.md', 'the words'], ['principles/building.md', 'the maxims behind it, graded']],
  'motion.md': [['motion-recipes.md', 'working code for each kind of motion'], ['microinteractions.md', 'small state changes'], ['immersion.md', 'scroll narratives and page transitions'], ['figma.md', 'specifying motion a design tool cannot show']],
  'gestures.md': [['mental-models.md', 'which gestures are learned and which are physical'], ['components/overlays.md', 'sheets and drawers as components'], ['motion-recipes.md', 'sheet and swipe recipes'], ['principles/acting.md', 'the motor laws'], ['scrolling.md', 'scrolling that stays native']],
  'geometry.md': [['shape.md', 'shape language and generated geometry'], ['apple-craft.md', 'what is documented about Apple\'s corners and grids'], ['figma.md', 'corner smoothing in the design tool'], ['principles/composing.md', 'proportion, honestly graded']],
  'feedback.md': [['components/feedback.md', 'progress, status and message components'], ['microinteractions.md', 'recipes for each small answer'], ['sensory.md', 'sound and haptics in depth'], ['perception.md', 'the timing limits of the senses']],
  'consistency.md': [['systems.md', 'design systems and tokens end to end'], ['figma.md', 'variables and handoff'], ['principles/building.md', 'consistency, convention and their limits']],
  'cognition.md': [['psychology.md', 'the evidence and its limits'], ['mental-models.md', 'metaphor and conceptual models'], ['effort.md', 'reducing what is asked of hands and attention'], ['accessibility.md', 'the complete accessibility guide'], ['internationalization.md', 'languages, scripts and formats']],
  'details.md': [['premium.md', 'surfaces, light and finish'], ['microinteractions.md', 'the small answers'], ['writing.md', 'micro-copy'], ['typography.md', 'micro-typography'], ['disciplines/content-strategy.md', 'designing with real content']],
  'performance.md': [['performance-recipes.md', 'diagnosis tables and fixes'], ['perception.md', 'what delay the senses notice'], ['immersion.md', 'the cost of scroll and 3D scenes'], ['scrolling.md', 'smooth scrolling at 60 to 144 Hz'], ['principles/sustaining.md', 'sustainable web design']],
  'psychology.md': [['principles/INDEX.md', '240 named effects, each graded'], ['perception.md', 'the senses as numbers'], ['engagement.md', 'reward, habit and the line'], ['effort.md', 'the effort models in practice'], ['aesthetics.md', 'the evidence on beauty']],
  'color.md': [['aesthetics.md', 'colour preference and harmony evidence'], ['dataviz.md', 'colour for data'], ['accessibility.md', 'contrast rules exactly'], ['systems.md', 'colour as tokens across platforms'], ['media/print-production.md', 'colour on paper: ink, profiles, proofs'], ['foundations/meaning.md', 'what colours mean, with the evidence'], ['principles/colour-light.md', 'more colour and light effects, graded'], ['canon/visual-media-brand.md', 'colour research, verified']],
  'typography-color.md': [['typography.md', 'choosing, pairing, scaling and loading type'], ['color.md', 'building and checking a palette'], ['accessibility.md', 'text size, spacing and contrast criteria']],
  'layout.md': [['screens/marketing.md', 'page anatomies'], ['screens/product.md', 'app screen anatomies'], ['shape.md', 'geometry as layout material'], ['navigation.md', 'structure above the page'], ['principles/composing.md', 'balance, rhythm and proportion, graded'], ['foundations/composition.md', 'composition for any medium'], ['media/editorial.md', 'page grids and canons'], ['media/posters-outdoor.md', 'the one-second layout']],
  'materials-depth.md': [['premium.md', 'recipes for shadow, border and gradient'], ['immersion.md', 'depth in scroll and 3D'], ['apple-craft.md', 'what Apple documents about materials']],
  'identity.md': [['shape.md', 'generated shapes for marks and systems'], ['directions.md', 'the identity around the mark'], ['imagery.md', 'icons, illustration and photography in use'], ['media/brand-guidelines.md', 'the brand book around the mark'], ['foundations/brand-strategy.md', 'the strategy a mark serves'], ['disciplines/type-design.md', 'logotype lettering and type licensing'], ['media/illustration.md', 'icon sets and pictograms'], ['media/print-production.md', 'print values for the mark']],
  'originality.md': [['directions.md', 'sixteen directions, fully specified, and how to deal them'], ['aesthetics.md', 'why things look good'], ['premium.md', 'finish'], ['imagery.md', 'art direction'], ['writing.md', 'voice'], ['screens/marketing.md', 'page structures that are not the template'], ['foundations/creativity.md', 'creative methods with evidence'], ['foundations/brand-strategy.md', 'distinctiveness as strategy'], ['principles/creating.md', 'creativity research, graded']],
  'delight.md': [['engagement.md', 'the science of reward, and the mechanics refused'], ['microinteractions.md', 'small state changes with code'], ['sensory.md', 'sound and haptics'], ['shape.md', 'geometric signatures']],
  'flows.md': [['guidance.md', 'pacing one decision at a time'], ['navigation.md', 'structure and wayfinding'], ['screens/product.md', 'what goes on each screen'], ['screens/commerce.md', 'checkout and its evidence'], ['ai-interfaces.md', 'flows with a model in them'], ['research.md', 'finding out whether it works'], ['disciplines/service.md', 'the service behind the flow'], ['responsibility/ethics.md', 'deceptive patterns and the regulators'], ['responsibility/privacy-security.md', 'consent and sign-in done right']],
  'components.md': [['components/actions.md', 'buttons, menus, shortcuts'], ['components/selection.md', 'selection controls'], ['components/forms.md', 'fields and validation'], ['components/navigation.md', 'navigation parts'], ['components/overlays.md', 'dialogs, sheets, popovers, toasts'], ['components/data.md', 'tables, lists, cards'], ['components/feedback.md', 'progress and status'], ['components/content.md', 'content blocks'], ['dataviz.md', 'charts'], ['components/inventory.md', 'every component a complete library needs'], ['components/dates-times.md', 'calendars and pickers in depth']],
  'studio.md': [['apple-craft.md', 'an annotated index of Apple\'s design talks and documented practice'], ['critique.md', 'frameworks and a scorecard'], ['research.md', 'testing with people'], ['foundations/mindset.md', 'the standards behind the habits'], ['workflows.md', 'end-to-end procedures per discipline'], ['leadership.md', 'running a design team']],
  'review.md': [['accessibility.md', 'a twenty-minute manual test'], ['research.md', 'heuristic evaluation and its limits'], ['rubrics.md', 'acceptance rubrics per medium'], ['improve.md', 'fixing what the review finds']],
  'toolkit.md': [['motion-recipes.md', 'working code per library'], ['performance-recipes.md', 'measuring and fixing'], ['immersion.md', 'scroll, 3D and page transitions'], ['video.md', 'product films from code'], ['systems.md', 'token pipelines']],
  'sources.md': [['principles/INDEX.md', 'each named effect with its origin and grade'], ['apple-craft.md', 'Apple\'s sessions and documented practice'], ['canon/interaction-cognition.md', 'papers on interaction and cognition'], ['canon/visual-media-brand.md', 'papers on visuals, media and brands']],
  'apple-lineage.md': [['apple-craft.md', 'an annotated session index and what is documented, reported or observed'], ['studio.md', 'the working method']],
  'premium.md': [['aesthetics.md', 'the evidence behind it'], ['typography.md', 'type in depth'], ['imagery.md', 'image treatment'], ['microinteractions.md', 'the moving details'], ['media/premium-brands.md', 'how premium and luxury brands communicate'], ['media/presentations.md', 'decks that look premium']],
  'platforms/web.md': [['motion-recipes.md', 'native and library motion code'], ['performance-recipes.md', 'Core Web Vitals and rendering'], ['accessibility.md', 'the complete accessibility guide'], ['components/overlays.md', 'dialog, popover and anchor positioning in use']],
  'platforms/apple.md': [['apple-craft.md', 'Apple\'s design sessions and documented practice'], ['platforms/emerging.md', 'spatial and wearable design beyond the basics'], ['sensory.md', 'Core Haptics and sound']],
  'platforms/cross-platform.md': [['platforms/emerging.md', 'spatial, wearables, cars and voice'], ['systems.md', 'one token source for every platform'], ['internationalization.md', 'languages, scripts and formats']],
  'platforms/games-consoles-os.md': [['platforms/emerging.md', 'spatial, cars and ambient displays'], ['sensory.md', 'controller haptics and sound'], ['engagement.md', 'what transfers from games, and what is refused'], ['disciplines/games.md', 'game design']],
};

const MARK = '**Goes further:**';
const only = process.argv.slice(2);
let changed = 0;
for (const [file, links] of Object.entries(LINKS)) {
  if (only.length && !only.includes(file)) continue;
  const path = join(refs, file);
  if (!existsSync(path)) { console.log('skip (missing):', file); continue; }
  const here = posix.dirname(file);
  const line = `${MARK} ${links
    .filter(([target]) => existsSync(join(refs, target)) || console.log(`  ${file}: target missing, left out: ${target}`))
    .map(([target, what]) => {
      const href = relative(here === '.' ? '' : here, target).split('\\').join('/');
      return `[${target.replace(/\.md$/, '').replace(/^.*\//, (m) => m)}](${href.startsWith('.') ? href : href}) (${what})`;
    })
    .join(' · ')}.`;
  let text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  const existing = new RegExp(`^\\*\\*Goes further:\\*\\*.*\\n\\n`, 'm');
  if (existing.test(text)) text = text.replace(existing, `${line}\n\n`);
  else if (text.includes('\n## Contents')) text = text.replace('\n## Contents', `\n${line}\n\n## Contents`);
  else { console.log('skip (no Contents heading):', file); continue; }
  writeFileSync(path, text);
  changed += 1;
}
console.log(`cross-links written in ${changed} file${changed === 1 ? '' : 's'}`);
