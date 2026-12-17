# Amir Faridi's website

A Jekyll site with a personal portfolio, books, CV, projects, and an essays section. It uses the al-folio theme with a dark editorial design and configurable site-wide palettes.

## Run locally

Install Ruby, Bundler, and ImageMagick, then run:

```sh
bundle install
bundle exec jekyll serve --port 4000
```

Open <http://127.0.0.1:4000/>. A production build is `bundle exec jekyll build`; its output is generated in the ignored `_site/` directory. The Ruby dependencies are pinned by `Gemfile.lock`. No Python/Jupyter installation is required.

## Content and assets

- `_pages/` holds the site's main pages; `_books/` and `_projects/` hold their respective collections.
- `_posts/` holds essays when they are ready to publish. Shared site styling is documented in `DESIGN.md`.
- `_sass/_middle-earth.scss` adds scene-free page-specific colors and focus/hover motion. The compact compass logo remains in the header; the realm illustrations and caption boxes were removed. Original book, project, and CV content is unchanged.
- `_data/palettes.yml` defines **Forest** as the default theme, three other supplied dark palettes, and the previous Original navy. Use the **Palette** control in the navigation to preview a choice across pages; an explicit choice is remembered locally. Edit the six colors and label in that YAML file to configure an option, then rebuild. Without JavaScript Forest remains.
- `assets/img/` holds the site's existing book covers, profile image, and project media. `_config.yml` controls navigation, plugins, and site settings.

Do not edit generated `_site/` files. Edit the sources and rebuild instead.
