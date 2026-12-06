# aqualification.lv

Static site for Dr. Jeļena Solovjova — swimming coach education, seminars, consultations.

Picking up recent work? See the [site handoff](HANDOFF.md) for the current seminar schedule and verification steps.

## Deploy to GitHub Pages

1. Create a new GitHub repo (e.g. `aqualification-site`) and push these files:
   ```
   git init
   git add .
   git commit -m "initial site"
   git branch -M main
   git remote add origin https://github.com/<user>/aqualification-site.git
   git push -u origin main
   ```
2. In the repo: **Settings → Pages → Source: Deploy from a branch → main / root**.
3. Under **Custom domain**, enter `aqualification.lv` and save.
4. Tick **Enforce HTTPS** once the cert is issued (may take a few minutes after DNS propagates).

## DNS (on SiteGround, where aqualification.lv lives)

In the SiteGround DNS Zone Editor, replace any existing A records for the apex domain with these four GitHub Pages A records:

| Type | Name | IPv4             |
|------|------|------------------|
| A    | @    | 185.199.108.153  |
| A    | @    | 185.199.109.153  |
| A    | @    | 185.199.110.153  |
| A    | @    | 185.199.111.153  |

Optionally add a CNAME `www → <user>.github.io` so `www.aqualification.lv` also resolves.

Remove the old SiteGround hosting A record for the apex if it conflicts. Propagation: up to a few hours.

## Editing content

The site is bilingual. Latvian is the primary version at the root, and English is a full copy under `en/`:

| Latvian | English |
|---|---|
| `index.html` | `en/index.html` |
| `ogre-turtle-swim-2025.html` | `en/ogre-turtle-swim-2025.html` |

**Always change both language versions together** (text, seminars, links, JSON-LD). Shared styles and scripts live in `site.css` / `site.js` (homepage) and `ogre-turtle-swim-2025.css` / `.js` (event page); English pages reference them with `../`.

### Language selection

`language.js` + `language.css` power the globe dropdown (LV / EN) in the top right of every page.

- A first-time visitor on a Latvian page whose browser language is not Latvian is redirected to the English page (path, query and hash are kept). English pages never redirect, and search-engine bots are never redirected.
- A choice made in the dropdown is remembered in `localStorage` (`aq-lang`) and wins over the browser language. `?lang=lv` / `?lang=en` sets the choice explicitly.
- Each page declares `hreflang` alternates (lv, en, x-default) and `canonical`; `sitemap.xml` lists all four pages.

Run the unit tests for the language logic with `node --test` from the repository root.

### Seminar schedule

The seminar calendar lives in `#seminar-schedule` inside the seminars section of `index.html` (and `en/index.html`). Each seminar is an `<li class="sem">` with `data-start` / `data-end` (YYYY-MM-DD), `data-label` and `data-title`. On page load, `site.js` compares these dates with today's date in Riga. It marks past seminars as "Noticis" / "Completed", hides their registration buttons, highlights the next seminar and updates the "Nākamais seminārs" / "Next seminar" link in the hero. Keep the static `is-past` / `is-next` classes roughly current for no-JS visitors, and update the `EducationEvent` JSON-LD in `<head>` when seminars change.

Raw content from Lena goes in `inputs/`, which is git-ignored and not published.
