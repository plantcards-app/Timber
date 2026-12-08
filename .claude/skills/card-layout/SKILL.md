---
name: card-layout
description: Use before changing anything a person SEES on a Timber card face (timber.html card CSS, the front template, panel art, badges, flags, tiles, labels) or when Oscar says something "looks off", "slapped on", "not central", "too small", "doesn't fit". A measure-mock-look-check routine so layout changes line up with the painted card art and are checked across the whole deck before they ship.
---

# Card layout: a keener eye

The card is painted art (frame, rail rosettes, panel parchment, gold linework) with
live HTML laid over it. Almost every "looks slapped on" complaint is the same bug: a
live element positioned by guesswork instead of by the painted feature under it.
Oscar's eye catches it on a phone. This routine catches it first.

## The rules

1. **Look before you touch.** Render the area as it is now, zoomed, before
   proposing anything. Never describe a layout you have not rendered.
2. **Find the painted anchor.** Every live element sits ON, IN or ALIGNED WITH
   something painted: a rosette, a rail centre line, a panel edge, a frame opening.
   Render the area WITH the element hidden too (`visibility:hidden`) so you can
   see exactly what it covers. Measure that feature's centre and extent in card %.
3. **Centre on the feature, cover it whole.** A badge over an ornament either
   covers all of it or none of it. Half-covered ornament reads as a mistake (the
   2026-11-24 safety flag: spikes of the rosette showed round its edges).
4. **Belong to the family.** New panels reuse the card's own art and palette: the
   SOIL frame through `border-image` (only its 18px edge, so no baked text shows),
   the parchment swatch `art/parch-swatch.png`, ink `#173B24` / `#3a2d12`, frame
   gold `#d3b264`, Georgia for values, the Trebuchet caps of SOIL for headings.
   A new colour needs a reason.
5. **Align edges with neighbours.** Same left/width as the panel it stacks with,
   the same ~4px gap the panels keep, tops or bottoms on a line already on the card.
6. **Offer variants side by side.** Two or three options, one change apart, in
   one strip. Oscar picks; do not ask him to imagine.
7. **Nudge in small steps.** When he says "too far left", move about 1-2px
   (0.3-0.5% of card width), not a new design.
8. **Check every variant of the card, not one.** Warning tiers (caution / harmful /
   severe), cards with no data for the element, holo cards (`HOLO`, their own panel
   art), edition cards (`EDITION`, outlined panels), fullart cards, long text.
9. **Make the check permanent.** If a layout rule matters, it goes in
   `design/audit-layout.js` as a measured rule (see rule G, the pH tile) and any new
   positioned element goes in `data/template-anchors.json`. Then the whole deck is
   checked on every run, not the one card you looked at.
10. **Report what was measured, not what "looks fine".** Gaps in px, centres in %.
    If something was judged by eye from a crop, say so.

## Tools

`tools/card-mock.js` renders any card from `timber.html` on disk (no server), with
optional CSS injected, and saves zoomed crops. Nothing in the repo is touched.

```sh
# what is there, what is under it, and a proposal, side by side
node tools/card-mock.js --out "$SCRATCH/m" --card "Winter Sun" --crop "0,0,20,14" --scale 4 \
  --variant "now|||" \
  --variant "bare|||.toxflag{visibility:hidden!important}" \
  --variant "try|||.toxflag{left:4.15%!important;width:7.2%!important}" \
  --strip "$SCRATCH/m/strip.png"
```

- `--card` matches a substring of latin or common name.
- `--crop "x,y,w,h"` is in % of the card face. Useful crops: top-left flag
  `0,0,20,14` · right column pH + soil `55,48,45,52` · pH tile `76,54,24,14` ·
  band `10,85,90,15` · whole card `0,0,100,100`.
- Read the strip with the Read tool, then send it to Oscar with SendUserFile
  (`display: render`) and a one-line caption naming each panel.

Card geometry to hand (template px on the 420x600 face, tidy layout 2026-12-08):
photo window 58.6-407.4 x, 8-573.7 y. Bottom panels sit INSIDE it with a 3px margin and
4px gaps: plaque 61.6-330.4 x / 369-540.3 y; pH tile 334.4-404.4 x / 335.5-396.4 y; SOIL
334.4-404.4 x / 400.4-540.4 y; band 61.6-404.4 x / 544.3-589.2 y (it covers the frame's
baked DOUBLE TAP TO MASTER line, Oscar's call). Rail centre line x ≈ 31.5; the rosette
under the safety flag; growth rail "Slow" label ends ≈ 325 y. Panels are scaled with
`transform: scale()` (origin top-left) so their px text grows with their art: change the
scale, not the width. audit-layout rule H fails the build if the margin, the gaps or the
shared edges drift by more than 0.6px — move panels as a set, never one alone.

## Before you call it done

```sh
node tools/template-geometry.js --check   # anchors still where they are locked
node tools/build-stamp.js --write         # the app changed, so restamp
node tests/run-all.js --jobs 3            # includes audit-layout over every card
```

Then send Oscar the before/after strip, say which numbers changed, and what you
checked (which tiers, holo, edition, no-data cards).

## Oscar's layouts from the Card Layout Board

Oscar drags parts of a real card around on the **Card Layout Board**
(<https://claude.ai/artifact/8RaRWN5eLwKXX9y2kEQcvu>, source in `design/layout-board/`)
and saves a proposal. When he says "build the saved layout":

1. `ArtifactData` `query` on collection `layouts` (that artifact's `url`), newest first;
   take the documents with `status: "open"`. Each has `card`, `note`, `text` (the same
   thing in words), `changes[]` and `added[]`.
2. A change is `{part, label, selector, hidden, from, to}`, boxes in **% of the card
   face**, measured as the part's drawn bounding box (a rotated part's rotated box). So
   convert to CSS through the delta, never by copying `to` into `left/top/width`: new
   CSS left = old CSS left + (to.left − from.left), and a size change is the ratio
   to.width / from.width applied to the CSS width. `hidden: true` means remove it.
   `added[]` are new things Oscar marked by position only (e.g. the photo date): build
   them there, in the card's own style.
3. Then the routine above: mock it with `tools/card-mock.js`, show Oscar, build, audit.
4. Mark it done: `ArtifactData` `update` with `{status: "done", doneNote: "<rev / what
   was built>", doneAt: <ms>}` pinned to the version you read. The board shows it as Built.

The board's card is cut from the live app by `node tools/layout-board-kit.js
[--card "<name>"]` (base.jpg + one transparent PNG per part + parts.json). After a
layout change ships, re-cut it and republish the board so it shows the current card.
