---
layout: default
title: notes
description: "Working notes across mathematics, computing, and other fields."
permalink: /notes/
nav: true
nav_order: 2
---

{% assign notes = site.notes | where_exp: 'note', 'note.parent == nil' | sort: 'title' %}

<div class="notes-index">
  <header class="notes-index__header">
    <p class="notes-eyebrow">FIELD NOTES <span aria-hidden="true">/</span> INDEX</p>
    <h1>notes</h1>
    <p class="notes-index__intro">Working notes across fields. Search by topic or follow a reading path.</p>
  </header>

  <section class="notes-index__collection" aria-label="Browse notes">
    <div class="notes-filters" id="notes-filters" hidden>
      <div class="notes-filters__search">
        <label for="notes-query">Search notes</label>
        <input id="notes-query" type="search" placeholder="Title, topic, or phrase" autocomplete="off">
      </div>
      <div>
        <label for="notes-field">Field</label>
        <select id="notes-field"><option value="">All fields</option></select>
      </div>
      <div>
        <label for="notes-tag">Tag</label>
        <select id="notes-tag"><option value="">All tags</option></select>
      </div>
    </div>

    <p class="notes-index__count" id="notes-count" role="status" aria-live="polite" aria-atomic="true">
      {{ notes.size }} {% if notes.size == 1 %}note{% else %}notes{% endif %}
    </p>

    <ol class="notes-list" id="notes-list">
      {% for note in notes %}
        {% assign aliases = note.search_aliases | join: ' ' %}
        {% assign part_titles = '' %}
        {% if note.series_id %}
          {% assign part_titles = site.notes | where: 'parent', note.series_id | map: 'title' | join: ' ' %}
        {% endif %}
        <li class="notes-entry" data-search-aliases="{{ aliases | append: ' ' | append: part_titles | escape }}">
          <span class="notes-entry__number" aria-hidden="true">{{ forloop.index }}</span>
          <div class="notes-entry__main">
            <p class="notes-entry__field">{{ note.field | escape }}</p>
            <h2><a href="{{ note.url | relative_url }}">{{ note.title | escape }} <span aria-hidden="true">↗</span></a></h2>
            <p class="notes-entry__description">{{ note.description | escape }}</p>
          </div>
          <div class="notes-entry__metadata">
            {% if note.status %}<p class="notes-entry__status">{{ note.status | escape }}</p>{% endif %}
            {% if note.tags.size > 0 %}
              <ul class="notes-entry__tags" aria-label="Topics">
                {% for tag in note.tags %}<li>{{ tag | escape }}</li>{% endfor %}
              </ul>
            {% endif %}
          </div>
        </li>
      {% endfor %}
    </ol>

    {% if notes.size == 0 %}<p class="notes-index__empty">No notes have been added yet.</p>{% endif %}
    <p class="notes-index__empty" id="notes-no-results" hidden>
      No notes match these filters. <button id="notes-reset" type="button">Clear filters</button>
    </p>

  </section>
</div>
<script defer src="{{ '/assets/js/notes-index.js' | relative_url | bust_file_cache }}"></script>
