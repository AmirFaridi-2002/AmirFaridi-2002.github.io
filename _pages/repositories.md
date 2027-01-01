---
layout: page
permalink: /repositories/
title: repositories
nav: true
nav_order: 4
realm: moria
---

{% assign repos = site.data.repositories.github_repos %}
{% assign subjects = repos | map: 'category' | uniq %}

<div class="repo-toolbar">
  <div class="repo-filters" role="group" aria-label="Filter by subject" hidden>
    <button type="button" data-filter="" aria-pressed="true">All <span>{{ repos.size }}</span></button>
    {% for subject in subjects %}
      <button type="button" data-filter="{{ subject | slugify }}" aria-pressed="false">{{ subject | escape }}</button>
    {% endfor %}
  </div>
  <a href="https://github.com/{{ site.data.repositories.github_users.first }}?tab=repositories">All on GitHub <span aria-hidden="true">↗</span></a>
</div>
<div class="repo-grid mb-5" aria-live="polite">
  {% for repo in repos %}
    {% include repository/repo_card.liquid repository=repo %}
  {% endfor %}
</div>
<script defer src="{{ '/assets/js/repositories.js' | relative_url | bust_file_cache }}"></script>
