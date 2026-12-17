---
layout: page
title: projects
permalink: /projects/

nav: true
nav_order: 3
realm: erebor
---

<div class="projects">
  {% assign sorted_projects = site.projects | sort: "importance" %}
  
  {% for project in sorted_projects %}
    {% if project.importance == 1 %}
      <div class="featured-project">
        <div class="img-wrapper">
          <img src="{{ project.img | relative_url }}" alt="{{ project.title }}">
        </div>
        <div class="content-wrapper">
          <span class="badge">{{ project.category | default: "Featured Project" }}</span>
          <h2>{{ project.card_title | default: project.title }}</h2>
          <p>{{ project.description }}</p>
          <a href="{{ project.url | relative_url }}" class="btn-outline">View Project <i class="fas fa-arrow-right ml-2"></i></a>
        </div>
      </div>
    {% endif %}
  {% endfor %}

{% assign other_projects = sorted_projects | where_exp: "item", "item.importance > 1" %}
{% if other_projects.size > 0 %}

<h3 class="mt-5 mb-4 font-weight-bold">Other Projects</h3>
<div class="other-projects">
{% for project in other_projects %}
<a href="{{ project.url | relative_url }}" style="text-decoration: none; color: inherit;">
<div class="project-card">
<div class="img-wrapper">
<img src="{{ project.img | relative_url }}" alt="{{ project.title }}">
</div>
<div class="content-wrapper">
<h3>{{ project.card_title | default: project.title }}</h3>
<p>{{ project.description }}</p>
</div>
</div>
</a>
{% endfor %}
</div>
{% endif %}

</div>
