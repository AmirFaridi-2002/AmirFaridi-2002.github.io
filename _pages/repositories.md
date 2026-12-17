---
layout: page
permalink: /repositories/
title: repositories
nav: true
nav_order: 4
realm: moria
---

<div class="repo-grid mb-5">
  {% for repo in site.data.repositories.github_repos %}
    {% include repository/repo_card.liquid repository=repo %}
  {% endfor %}
</div>
