# VIML lab website

A static site built by GitHub Pages. There is nothing to install: edit a file on github.com and the site rebuilds.

## Change content

| To change | Edit |
| --- | --- |
| Lab name, logo, intro, address, phone, openings | `_data/lab.yml` |
| Research areas | `_data/research.yml` |
| People, alumni, interns | `_data/people.yml` |
| Papers and preprints | `_data/publications.yml` |
| Patents, projects, datasets | `_data/patents.yml`, `_data/projects.yml`, `_data/datasets.yml` |
| News | `_data/news.yml` |

Photos: put the file in `assets/img/people/` and add `photo: assets/img/people/name.jpg` to that person.

Yellow "confirm" tags mark text that needs a check. Delete a `draft: true` entry (or `intro_draft`, `phone_draft`, `openings_draft` in `lab.yml`) to remove one tag, or set `show_drafts: false` in `_config.yml` to hide them all.

Animations live in `assets/motion.js` and the last part of `assets/style.css`. `assets/lenis.min.js` is the [Lenis](https://github.com/darkroomengineering/lenis) library (MIT License) that smooths mouse wheel scrolling. They switch off for visitors whose device asks for reduced motion.

## Publish

Push these files to a GitHub repository, then open Settings > Pages, choose "Deploy from a branch", and pick the branch that holds these files and `/ (root)`.

## Preview on your computer (optional)

    bundle install
    bundle exec jekyll serve
