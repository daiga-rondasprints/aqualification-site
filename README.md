# aqualification.lv

Static site for Dr. Jeļena Solovjova — swimming coach education, seminars, consultations.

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

Everything is in `index.html` — one file, inline CSS and JS. The public site is Latvian-only for now; do not add a language toggle or hidden English copy until the Latvian version is approved.

### Seminar schedule

The seminar calendar lives in `#seminar-schedule` inside the seminars section of `index.html`. Each seminar is an `<li class="sem">` with `data-start` / `data-end` (YYYY-MM-DD), `data-label` and `data-title`. On page load, a small script compares these dates with today's date in Riga. It marks past seminars as "Noticis", hides their registration buttons, highlights the next seminar and updates the "Nākamais seminārs" link in the hero. Keep the static `is-past` / `is-next` classes roughly current for no-JS visitors, and update the `EducationEvent` JSON-LD in `<head>` when seminars change.

Raw content from Lena goes in `inputs/`, which is git-ignored and not published.
