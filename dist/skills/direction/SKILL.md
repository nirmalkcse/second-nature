---
name: direction
description: "Choose or deal a fully specified aesthetic direction (type, palette, shape, motion, layout) so a design starts from a point of view."
argument-hint: "[list | show <name> | deal | a description of the product]"
disable-model-invocation: true
---

Arguments: $ARGUMENTS

- `list`, `show <name>` or `deal`: run `node ../second-nature/scripts/direction.mjs $ARGUMENTS` and show the result.
- A description of a product: read `../second-nature/references/originality.md` (sections on point of view and the first-idea discard), write the point of view in physical terms, then propose three directions that differ in kind, each in two lines with what it would cost and what it would say. Recommend one and say what is given up. Taste is the person's call: let them choose.
- Nothing: ask what the product is and who it is for.

A direction is a starting commitment, not a skin. Whatever is chosen, keep navigation, forms and affordances conventional.

Paths: `../second-nature` is the `second-nature` skill folder installed beside this one. Resolve it to a full path before running a command, because a shell resolves relative paths against its working directory, not this file. If that folder is missing, use the tools of the `second-nature` MCP server instead (`library_read`, `audit`, `improve`, `palette`, `tokens`, `effort`, `direction`).
