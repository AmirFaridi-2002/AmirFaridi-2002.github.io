---
name: Amir Faridi — dark editorial site with page-specific accents
colors:
  primary: "#C5A572"
  on-primary: "#101C19"
  surface: "#101C19"
  on-surface: "#E8DFC8"
  surface-raised: "#1B2C26"
  on-surface-raised: "#E8DFC8"
  muted: "#8FA38C"
  rule: "#34483D"
  ring: "#C5A572"
typography:
  display: "Georgia, Cambria, serif"
  body: "Arial, Helvetica, sans-serif"
  mono: "ui-monospace, SFMono-Regular, Consolas, monospace"
spacing:
  unit: "8px"
  reading: "70ch"
  wide: "1280px"
rounded:
  base: "4px"
components:
  navigator: "{colors.surface}"
  navigator-active: "{colors.primary}"
  blog-underline: "{colors.primary}"
  project-rule: "{colors.primary}"
  repository-seam: "{colors.muted}"
  book-rule: "{colors.rule}"
  cv-rule: "{colors.muted}"
  code-panel: "{colors.surface}"
  focus-ring: "{colors.ring}"
---

## Overview

The Jekyll site uses a dark scientific-editorial visual language: precise, quiet, readable. Its primary taste direction is minimalist/editorial. Page-specific moss, silver, bronze and oxblood accents suggest different Middle-earth settings without separate palettes. The user expressly removed only the realm illustrations and the caption boxes placed over them, including the Council backdrop; the small shared compass logo and all other non-image refinements remain. The original book covers, portfolio images, Tom Bombadil portrait and CV PDF remain real content.

## Signature Element

A small original compass logo and thin gold editorial line connect the shared masthead and content. Each page uses one different, functional material response on its _existing_ content: an ink-like article underline, a forge-colored project rule, a stone-door-like repository seam, a quiet book-cover lift, or a pale CV frame. These are CSS state treatments, not picture frames or captions. The site should remain recognizable as a personal portfolio rather than a themed gallery.

## Colors

Forest is the default: `#101C19` background, `#1B2C26` raised surface, `#E8DFC8` primary text, `#8FA38C` secondary, `#34483D` rules, and `#C5A572` links, active markers and focus. Other choices replace the six roles consistently across the site. Small page-specific rules blend the _current_ border, accent and muted color instead of freezing pigments from any one palette. These accents never become long-form text. No competing light palette or new illustrated background.

## Palette Preview

Forest is first in `_data/palettes.yml` and is the default when no choice is saved. The other three **user-supplied** dark palettes and the previous Original navy remain available from the labeled native control in the shared navigation. The YAML records are the source for the six values, option names and default order; a Liquid-generated CSS block defines both the default `:root` values and each `:root[data-site-palette="id"]` override. The selector sets one global palette across all routes and remembers an explicit selection in local storage. A blocked or invalid stored value falls back to Forest without preventing navigation; an explicitly saved Original choice is honored. Initialize a saved root attribute in the head before paint; do not animate the entire page when changing colors. The user can edit a YAML record to configure values without changing CSS or JavaScript.

| Choice        | Background | Surface   | Border    | Accent    | Muted     | Primary text |
| ------------- | ---------- | --------- | --------- | --------- | --------- | ------------ |
| Forest        | `#101C19`  | `#1B2C26` | `#34483D` | `#C5A572` | `#8FA38C` | `#E8DFC8`    |
| Olive         | `#191D19`  | `#2B3027` | `#4C5540` | `#C6A875` | `#B4B49C` | `#E0D6C1`    |
| Slate         | `#141B24`  | `#242F3C` | `#465766` | `#C4AC7D` | `#A3ADB5` | `#EAE6DC`    |
| Hearth        | `#211C17`  | `#332B21` | `#51543B` | `#D1B47C` | `#B9AB91` | `#EFE2C8`    |
| Original navy | `#101923`  | `#192735` | `#3b4d59` | `#d1ae77` | `#aeb8bf` | `#e8e7df`    |

The supplied pairs were checked mathematically before implementation: even the lowest muted-on-surface contrast among these four is 5.43:1. Keep the six supplied hex values exact; auxiliary focus and code surfaces may derive from them but must not silently replace the supplied roles. Route-specific rules may use a subtle mix of the chosen accent and border rather than fixed colors from Original.

## Typography

Georgia/Cambria for large titles and section headings, Arial/Helvetica for prose/navigation, system mono for code. Desktop headings use the existing responsive 48–76px scale; body is 17–18px and at least 16px on phones. No fictional glyphs or faux Tolkien typeface. MathJax and original cover lettering are unchanged.

## Layout

Shared frame: a 64px masthead, centered editorial content, thin-rule section boundaries, and restrained footer. The home keeps its existing masthead and authentic portrait; blog keeps the ruled archive; projects use the existing featured split; repositories a typographic index; books a cover shelf; CV its native PDF frame. At 375px content reflows without page-level horizontal scroll. Code and marked comparison tables alone may scroll locally. Never enlarge the 249×185 portrait beyond its intrinsic resolution.

## Route Matrix

| Route                 | Internal motif | Visible treatment                        | Interaction                                     |
| --------------------- | -------------- | ---------------------------------------- | ----------------------------------------------- |
| `/`                   | Shire          | Moss-tinted home rule; no new scene      | Primary project action lifts 2px on focus/hover |
| `/blog/`              | Rivendell      | Silver-toned archive rule                | Actual post link gains an ink-like underline    |
| `/projects/`          | Erebor         | Copper edge on the real featured project | Project rule brightens on focus/hover           |
| `/repositories/`      | Moria          | Silver seam on each real repository row  | Selected row's seam lights                      |
| `/books/`, `/books/*` | Red Book       | Oxblood year rule and existing covers    | Cover link lifts 3px on focus/hover             |
| `/cv/`                | Gondor         | Pale rule around existing PDF viewer     | Original resource links lift slightly           |

## Elevation & Depth

Flat tonal layers and one-pixel rules. No illustrated threshold, blanket blur, glass panel, or heavy drop shadow. Existing authentic covers and project media may retain their natural grounding. The PDF remains the original light document in a dark frame.

## Shapes

A single 4px radius governs controls and panels; the small circular compass logo is a deliberate exception, not a second UI corner system. No pill-heavy badges. Interactive states change an existing line or position, not the layout structure.

## Components

Masthead: original compass logo beside the site-name text, search and mobile navigation, active-page marker, and a visible native palette selector with an associated label. Match the label's 12px typography, case, and baseline to the navigation links; in the mobile menu it starts on the same left edge as the page links rather than floating to the right. The selector must work with keyboard and touch, and its value must match the applied theme after reload. With JavaScript disabled, the inert selector is hidden and Forest remains. Lists/cards: preserve all existing destinations and content. Internal `realm-*` classes are style hooks only; they render no realm label. No realm `<figure>`, caption, scene asset, or background illustration is permitted by this revision. Search, PDF links, real item links, and empty states keep their original semantics. Focus-visible is explicit on dark grounds.

## Motion & Interaction

Native smooth anchor navigation, 160–240ms ease-out hover/focus transitions on content the visitor can actually use. Movement at most 3px; no autoplay sequence, scroll library, RAF loop, hidden-until-observed content, particles, or decorative image animation. Hover and focus have matching visible results. `prefers-reduced-motion: reduce` disables the transforms/transitions and makes anchor navigation instant. The page is complete with JavaScript and animation disabled.

## Do's and Don'ts

Do keep warm gold, serif display and thin-rule cadence, the original compass logo, and the non-image motion refinements. Do preserve all original book covers, project images, portrait and CV. Do not reintroduce the removed realm text boxes, scene illustrations, Council background, or art generator. Do not copy film art, maps, inscriptions, film logos, fonts, or music. Do not turn a portfolio into a game UI, cover prose with texture, or invent claims and metrics.

## Accessibility Constraints & Accepted Debt

Semantic headings and links, visible focus, sufficient contrast on real backgrounds, usable keyboard paths, reduced motion, and no new page-level overflow. Original third-party badges and the external PDF viewer remain outside the site's own CSS control. A browser screenshot is visual evidence, not WCAG or screen-reader certification.

## Research Log

The current templates, shared palette and page collections were inspected. A set of original SVG scenes and caption portals was subsequently built and previewed; the user clarified that only these scene assets and their overlaid captions should be removed, not the compass logo or other styling. After a clean Jekyll rebuild, all six public primary routes were checked at 1440px and 375px: no realm scene or caption remained, the compass logo was present, and no page-level horizontal overflow was observed. A book-detail page retained its original cover and reduced-motion mode disabled the compass transition and smooth scrolling. No physical-device or screen-reader audit was performed.

Palette QA: the four supplied six-color records were compared exactly against their YAML values. A browser pass covered all five choices across six public primary routes at 375px (30 route–palette states, with no palette mismatch or page-level horizontal overflow); five route-specific accent rules changed between Forest and Hearth. The Palette label was brought onto the navigation text line at 1440px and its left edge aligned with the page links in the open 375px mobile menu. Native keyboard selection, cross-route persistence, invalid-storage fallback, and the Forest/no-JavaScript fallback were observed. These browser checks do not constitute a full accessibility or physical-device audit.

The subsequent default change was checked in a fresh browser without a stored choice: Forest was selected on all six public primary routes at 375px with no horizontal overflow. With JavaScript disabled, the palette control was hidden and Forest still rendered. An explicitly saved Original navy selection continued to persist across navigation; an invalid saved ID fell back to Forest.
