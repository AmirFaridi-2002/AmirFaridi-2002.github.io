# Amir Faridi's website

A Jekyll site with a personal portfolio, books, CV, projects, and an essays section. It uses the al-folio theme with a dark editorial design and configurable site-wide palettes.

## Run locally

Install Ruby, Bundler, and ImageMagick, then run:

```sh
bundle install
bundle exec jekyll serve --port 4000
```

Open <http://127.0.0.1:4000/>. A production build is `bundle exec jekyll build`; its output is generated in the ignored `_site/` directory. The Ruby dependencies are pinned by `Gemfile.lock`. No Python/Jupyter installation is required. Restart `jekyll serve` after changing `_config.yml`; the running preview does not reload collection settings.

## Content and assets

- `_pages/` holds the site's main pages; `_books/` and `_projects/` hold their respective collections.
- `_posts/` holds essays when they are ready to publish. Shared site styling is documented in `DESIGN.md`.
- `_notes/` holds field notes. The `/notes/` index shows one entry per parent note and derives its filters from its field and tags; its search also matches child-section titles for multipart notes. For a multipart note, give the parent a `series_id` (see `_notes/lambda-cube.md`), then create child Markdown files with matching `parent`, numbered `part`, and `layout: note-part` (see `_notes/lambda-cube/`). The parent uses `_layouts/note.liquid` as a reading map; each child gets its own URL, breadcrumbs, section navigation, and previous/next links from `_layouts/note-part.liquid`. All seven λ-cube parts now have developed content; the Propositions as Types part treats dependent pairs in an explicitly specified extension, not as primitives of bare λC. Their numbered mathematical statements use the reusable `_includes/note-statement.liquid` include (`kind`, `number`, `title`, and Markdown `content` captured in the note). Each part ends with advanced, unanswered Questions; proof-free results remain open to further formalization.
- `_sass/_middle-earth.scss` adds scene-free page-specific colors and focus/hover motion. The compact compass logo remains in the header; the realm illustrations and caption boxes were removed. Original article, book, project, and CV content is unchanged.
- `_data/palettes.yml` defines `forest` as the default choice, with `olive`, `slate`, `hearth`, and `navy` as alternatives. The `navy` option keeps its previous `original` ID so saved choices still work. Use the palette dropdown in the navigation to preview a choice across pages; an explicit choice is remembered locally. Edit the six colors and option label in that YAML file to configure a choice, then rebuild. Without JavaScript, forest remains the default.
- `assets/img/` holds the site's existing book covers, profile image, and project media. `_config.yml` controls navigation, plugins, and site settings.

Do not edit generated `_site/` files. Edit the sources and rebuild instead.
