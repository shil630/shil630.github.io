### UX 设计案例 (UX Case Studies)

{% for project in site.data.works.works -%}
{% assign detail = site.pages | where: "work_id", project.slug | first -%}
{% if detail -%}
- [{{ project.title }}]({{ detail.url | absolute_url }}): {% if include.full %}{{ detail.company }} · {{ detail.role }}。{{ detail.description }}{% else %}{{ project.description_zh }}{% endif %}
{% endif -%}
{% endfor -%}
