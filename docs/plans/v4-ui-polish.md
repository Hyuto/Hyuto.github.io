# v4 UI Polish Plan

> **Status:** done 2026-12-22 (phases 1–6). Work happens on `v4-dev`.
> **Scope:** spacing, containment (children leaving their parent), notebook output, mobile, dark mode.

## How the audit was done

All 11 route variants (home, about, 404, 4 posts, 1 translation, 3 showcases) were measured in
Chromium at 320, 768, 375, and 1280px: every element's box against its parent's content box, and the
gap between sibling blocks. Selected states were also checked by screenshot: resize from desktop to
mobile, tag filters, TOC sheet, YOLO settings, and dark mode on posts.

Not covered yet: YOLO with an image or webcam running, open Disqus comments, the class-filter
popover, and Safari/Firefox. Phase 6 covers them.

## Findings

### A. Spacing

| ID | Finding | Evidence | Cause |
| -- | ------- | -------- | ----- |
| A1 | Many gaps collapse to **0px** | Title → date, title → intro (showcases), "About Me!" → photo, bio text → resume button, card description → tags, 404 title → text | Tailwind v4 emits `space-y-*` with zero specificity, so `m-0` on a child cancels it. |
| A2 | Headings in posts sit too far apart | `h2`: 66px above, 33px below. `h3`: 44px above, 17px below | Typography plugin `em` margins multiplied by our larger heading sizes |
| A3 | Blocks in posts use different gaps | Code and images 32px; tables and plain fences 24px; paragraphs 20px | `rehype-pretty-code` wraps code in a `<figure>` whose 2em margin beats `my-6` |
| A4 | Dead space in showcases | About 80px between chart and buttons (digit), and below the chart (sentiment) | The empty prediction row keeps `min-h-8` plus two 24px gaps |
| A5 | Loose page frame | Header 40/48px below; 65px around each separator | Stacked `space-y-8` and header margins |

### B. Children leaving their parent

| ID | Finding | Evidence | Cause |
| -- | ------- | -------- | ----- |
| B1 | Probability chart sticks out of the Digit Recognizer card | 23px past the card border at 768, 1024, and 1280px | Grid `1fr` cannot shrink below the canvas width (no `min-w-0`) |
| B2 | Tables are crushed instead of scrolling | At 375px `ID` prints as `I/D` and `461` as `4/6/1`; `label` also breaks at 1280px | `overflow-wrap: anywhere` on `.prose` lets columns shrink to one character |
| B3 | Focus ring is clipped in the YOLO settings sheet | Top of the threshold input is cut off | `overflow-y-auto` wrapper has no padding |
| B4 | Post images are 2px narrower than code blocks | 630px image in a 632px column | Hard-coded `sm:max-w-[630px]` |

Existing tests miss B1 and B2 because they only compare the page's `scrollWidth` with the window.

### C. Notebook output

| ID | Finding | Evidence | Cause |
| -- | ------- | -------- | ----- |
| C1 | Text output renders as normal paragraphs, with line breaks lost | 56 blocks in 5 files (16 + 14 + 14 + 3 + 9) | Outputs are 4-space indented; MDX does not support indented code |
| C2 | Very long training logs | Two 905-line logs in each `bdc-satria-data-2021` file; page is ~120,000px tall at 375px | No height limit |
| C3 | Commands and examples are labelled `$ output` | 14 fences without a language | `CodeBlock` treats "no language" as output |
| C4 | DataFrame tables, plots, and charts look unrelated to their cell | All posts | No output container |
| C5 | Raw ANSI colour codes in the text | 4 lines in each 2021 file | Copied from the terminal |

### D. Readability and dark mode

| ID | Finding | Cause |
| -- | ------- | ----- |
| D1 | Plot titles and axis labels are invisible in dark mode (33 of 41 post images are partly transparent) | Transparent PNGs with black text |
| D2 | Post headings look thin (500 instead of 700) | The autolink `<a>` gets the prose link weight |
| D3 | Inline code shows literal backticks | Typography plugin `::before` / `::after` |

### E. Mobile and touch

| ID | Finding |
| -- | ------- |
| E1 | Targets below our own 44px rule: tags (24px), Copy (32px), language switcher (36px), header link (31px), language filters (39–40px wide) |
| E2 | Scroll-to-top button covers text and code at the right edge |
| E3 | Opening YOLO settings focuses the number input, which can open the phone keyboard |
| E4 | "Next post" arrow drifts to the far right, away from its left-aligned title |
| E5 | Theme icon sits about 12px inside the right edge of the column |

## Target spacing

One scale, used everywhere:

| Where | Now | Target |
| ----- | --- | ------ |
| Page header → content | 40 / 48px | 24 / 32px |
| Page sections; each side of a separator | 32px | 24px |
| Title → meta or intro | 0px | 8px |
| Cards in the home list | 32px | 32px (keep) |
| `h2` above / below | 66 / 33px | 40 / 12px |
| `h3` above / below | 44 / 17px | 32 / 8px |
| Paragraph ↔ paragraph | 20px | 20px (keep) |
| Code, table, image, chart, tabs | 24 or 32px | 24px |
| Code cell → its own output | 32px | 8px |

`h2` in posts also drops from 33px to about 28px on phones.

## Phases

Each phase is one reviewable commit. Phases 1–3 cover the main complaints.

### Phase 1: Spacing foundation (A1–A5, D2, D3) — done

- Replace all 25 `space-y-*` uses in `v4/src` with `flex flex-col gap-*`, and remove redundant
  `m-0`. Check that badges, buttons, and inline links do not stretch.
- Apply the target scale to `.prose` in `globals.css`, and reset the code `<figure>` margin.
- Restore heading weight 700; remove the backticks and give inline code a subtle background.
- Render the prediction row only when there is a result, keeping the `aria-live` region mounted.

**Done when:** no unintended 0px gap remains, and measured gaps match the table above.

### Phase 2: Containment (B1–B4) — done

- Chart: `min-w-0` on the chart wrapper and `minmax(0, 1fr)` grid tracks in both chart showcases.
- Tables: normal word breaking inside cells, natural column widths, horizontal scroll inside a
  bordered wrapper, and smaller text on mobile.
- Sheet: padding in the scroll area so focus rings are fully visible.
- Images: use the full column width.

**Done when:** no element crosses its parent's content box at any of the four widths, except inside
an intentional scroll area.

### Phase 3: Notebook output (C1–C5, D1) — done

- Add an output style that is clearly not prose and not input code: an `Output` label, a left accent
  border, a page-coloured background, and smaller monospace text with line breaks kept.
- Convert the 56 indented blocks to ```` ```output ```` fences. Only fences, indentation, and ANSI
  codes change. Review each block first, so that real prose is not converted.
- Add a remark plugin in `velite.config.ts` that groups a Python block with the output, table, plot,
  or chart directly after it. Tables and images then need no content edits.
- Limit long output to about 320px with an inner scroll and a "Show all" button.
- Give fences without a language a neutral header instead of `$ output`.
- Put post images on a light surface in dark mode so axis labels stay readable.

**Done when:** no output renders as a paragraph, and the ID and EN 2021 posts match.

### Phase 4: Mobile and touch (E1–E5) — done

- Enlarge the hit areas in E1 without making the controls look bigger.
- Show scroll-to-top only when scrolling up, and keep it clear of the footer.
- Focus the sheet title, not the input, when YOLO settings opens.
- Align the next-post arrow with its title, and the theme icon with the column edge.

### Phase 5: Item-by-item pass — done

Check every item at 320, 375, 768, and 1280px in light and dark mode:

- [x] Header, theme menu, bio, footer, skip link
- [x] Home: filters, active tags, empty state, cards
- [x] About and 404
- [x] Post: header, language switcher, TOC (sheet and sidebar), tags, post nav, comments
- [x] MDX: headings, lists, quotes, inline code, code, output, tables, images, tabs, charts, math
- [x] Digit Recognizer: loading, empty, drawn, predicted, error
- [x] Sentiment Detector: loading, empty, predicted, error
- [x] YOLOv5: empty, image, webcam, settings, class filter, error

Found and fixed:

- Charts kept the colours of the previous theme after a live theme switch.
- Sentiment Detector: Retry never worked after the ONNX runtime failed to download.
- YOLOv5: unreadable box labels, tall images pushing the controls off screen, and the close button
  covering very wide images.
- Dark mode: the sheet backdrop was light, and class filter chips had no visible edge.
- Phones: the loading status sat low in tall cards, and the canvas hint was not centred at 320px.

Not covered: a physical camera (a simulated one was used).

### Phase 6: Regression tests and docs — done

- Extend `quality.spec.ts` with a parent/child containment check and add 320 and 768px.
- Add tests for the output plugin, table scrolling, and long-output expansion.
- Check the states the audit skipped, plus Safari and Firefox engines.
- Update `styling-and-theming.md` (spacing scale, "no `space-y` with `m-0`") and
  `writing-blog-posts.md` (`output` fences).
- Run the full Definition of Done.

Firefox 130 and WebKit 18 showed no layout or console problems. The Windows build of WebKit ignores
variable font weights and has no WASM SIMD, so bold text and the Sentiment Detector still need a look
on a real iPhone or Mac.

## Out of scope

Post wording, new dependencies, fonts or brand colours, and deployment.

## Decisions

**Long output** collapses to about 320px with "Show all".
