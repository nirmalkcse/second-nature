# Second Nature for Figma

A development plugin that audits the current selection or page with the same rules as
`skills/second-nature/scripts/figma-audit.mjs`, creates a "Second Nature" variable collection with
Light and Dark modes from one accent colour, and binds loose fills to the nearest token.

**Status: untested in Figma.** It was written against Figma's plugin documentation (manifest fields,
`documentAccess: "dynamic-page"`, the variables API) in December 2026 and exercised in Node against a
stub of the `figma` object (`tests/figma-audit.test.mjs`), but it has not been run inside Figma. Try it on
a copy of a file first, and report what breaks.

## What it does

| Command | Result |
| --- | --- |
| Audit selection | The selected layers, judged against their ancestors' fills (for contrast) and names (for mobile frames) |
| Audit page | Every layer on the current page |
| Select layer | Selects and zooms to the layer behind a finding, switching page if needed |
| Create variables | Creates or updates the collection: `neutral/1` to `danger/12` per mode (hidden from publishing, no picker scopes), `semantic/page`, `semantic/text` and the rest as aliases, with web code syntax `var(--sn-…)` |
| Bind selected fills | Binds each unbound solid fill and stroke in the selection to the nearest Second Nature variable within reach (semantic names first); layers inside instances are left alone, because binding there creates overrides |

Rules and severities are those of the CLI: contrast and targets under 24 × 24 px on mobile frames
**break trust**; text under 12 px and targets under 44 × 44 px **feel cheap**; type, colour and radius
sprawl, off-grid auto layout, unbound fills and default layer names are **polish**.

## Load it as a development plugin

1. Build `code.js` (it is committed, so this is only needed after changing a source):
   `node integrations/figma-plugin/build.mjs`
2. In the Figma desktop app (development plugins do not load in the browser): Plugins, Development,
   Import plugin from manifest, then choose `integrations/figma-plugin/manifest.json`.
3. Run it from Plugins, Development, Second Nature. The menu offers Audit selection, Audit page and Open panel.

The manifest's `id` is a placeholder for development. Figma assigns a real id when a plugin is published;
replace it then.

## How it is built

`code.js` is generated, never edited. `build.mjs` concatenates, inside one function scope:

- `skills/second-nature/assets/color.js` (palette, contrast, OKLCH), `export` removed
- the `SEMANTIC` table from `skills/second-nature/scripts/tokens.mjs`, as data
- the region of `skills/second-nature/scripts/figma-audit.mjs` between `shared:start` and `shared:end`
- `src/main.js`, the plugin-only code (reading plugin nodes, variables, selection, binding)

So a rule changed in `figma-audit.mjs` changes the plugin on the next build, and
`node integrations/figma-plugin/build.mjs --check` (run by the tests) fails while `code.js` is stale.

## Privacy

`networkAccess.allowedDomains` is `["none"]`: the plugin makes no network requests. Findings stay in
the panel; nothing is stored outside the Figma file.

## Auditing without the plugin

Export the file as JSON and run the CLI, which needs no Figma account beyond the one that made the export:

```bash
curl -H "X-Figma-Token: $FIGMA_TOKEN" "https://api.figma.com/v1/files/<file-key>" > file.json
node skills/second-nature/scripts/figma-audit.mjs file.json
node skills/second-nature/scripts/figma-audit.mjs light.tokens.json dark.tokens.json   # variables exported from the variables panel
```
