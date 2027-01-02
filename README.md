# VIML lab website

A static site built by GitHub Pages. There is nothing to install: edit a file on github.com and the site rebuilds.

## Change content

| To change | Edit |
| --- | --- |
| Lab name, logo, intro, address, phone, openings | `docs/_data/lab.yml` |
| Research areas | `docs/_data/research.yml` |
| People, alumni, interns | `docs/_data/people.yml` |
| Papers and preprints | `docs/_data/publications.yml` |
| Patents, projects, datasets | `docs/_data/patents.yml`, `docs/_data/projects.yml`, `docs/_data/datasets.yml` |
| News | `docs/_data/news.yml` |

Photos: put the file in `docs/assets/img/people/` and add `photo: assets/img/people/name.jpg` to that person.

Google Scholar: add `scholar: ID` to that person. The ID is the part after `user=` in the profile address, such as `KL5XgKgAAAAJ`.

Yellow "confirm" tags mark text that needs a check. Delete a `draft: true` entry (or `intro_draft`, `phone_draft`, `openings_draft` in `lab.yml`) to remove one tag, or set `show_drafts: false` in `docs/_config.yml` to hide them all.

Light and dark mode: `docs/assets/theme.js` runs the switch in the menu. The dark colours are in the "Dark mode" part of `docs/assets/style.css`.

Animations live in `docs/assets/motion.js` and the last part of `docs/assets/style.css`. `docs/assets/lenis.min.js` is the [Lenis](https://github.com/darkroomengineering/lenis) library (MIT License) that smooths mouse wheel scrolling. They switch off for visitors whose device asks for reduced motion.

## Publish

GitHub Pages publishes the `docs` folder of the `main` branch (Settings > Pages). Every change to `main` goes live in a few minutes.

## Preview on your computer (optional)

    cd docs
    bundle install
    bundle exec jekyll serve
