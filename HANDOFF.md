# Aqualification site handoff

This is a static, bilingual site for Dr. Jeļena Solovjova. [GitHub Pages](https://github.com/daiga-rondasprints/aqualification-site) publishes from `main` at the repository root to [aqualification.lv](https://aqualification.lv/). There is no build step. See the [README](README.md) for deployment, language selection, and seminar markup.

## What is already shipped

- Latvian and English homepages and Ogre Turtle Swim 2025 event pages, with a language switcher that remembers the visitor's choice.
- Homepage typography, social share imagery, contrast, and accessibility fixes, including skip links, photo viewer keyboard controls and focus management, and focusable race results tables.
- The updated 2027 seminar schedule and Google Form registration links in both languages. The three autumn 2026 seminars are retained as past events.

The latest seminar changes are in `6e42bcd` (schedule and fees), `e5b9966` (website hours), and `f7800c3` (replacement February form).

## Seminar details as of 6 December 2026

| Seminar | Date | Website hours (Riga time) | Fee | Registration |
| --- | --- | --- | --- | --- |
| Swimming technique and functional preparation | 17–18 January 2027 (two days) | 08:00–16:30 each day | €150 | [January form](https://forms.gle/p7AvyY3YczNTNQLp7) |
| Shoulder girdle and cervical spine overload in swimming | 7 February 2027 (one day) | 08:00–16:30 | €85 | [February form](https://forms.gle/FMiiJn6pK8YXvn7y8) |

**Known difference:** Both forms currently say **09:00–16:30**. The website was intentionally left at **08:00–16:30** after confirmation with Lena. Do not assume the earlier time is for check-in. Confirm with Lena before changing the listing. Registration is through Google Forms only; general contact options are separate.

## How to continue

1. Start from the latest `main` (`git pull --ff-only origin main`). Editorial inputs, when available, are kept in the ignored `inputs/` folder; the December brief was in `inputs/06dec/`. Do not commit source documents.
2. For seminar changes, update [the Latvian homepage](index.html) and [the English homepage](en/index.html) together. Sync the visible cards, their `data-*` attributes, the static next-seminar hero text, and the `EducationEvent` JSON-LD (including both URL fields if a registration link changes). [The shared script](site.js) calculates past, current, and next status using the date in `Europe/Riga`.
3. Run `node --test` from the repository root. The five existing unit tests cover language selection and route mapping, not the seminar schedule. To preview all four pages locally, run `python -m http.server 8801` from the repository root. Use `/?lang=lv` to test Latvian explicitly and `/en/` for English.
4. For a seminar update, check both homepages on desktop and at a narrow phone width (320 px). Confirm the next-seminar banner, dates, hours, fees, and registration destinations; open the forms without submitting them. For shared navigation or accessibility changes, also check both event pages, keyboard navigation, photo viewers, and race results.
5. After publishing to `main`, allow GitHub Pages to deploy, then verify the change on the live [Latvian](https://aqualification.lv/?lang=lv) and [English](https://aqualification.lv/en/) pages. On 6 December 2026, both pages were verified to show the updated dates, website hours, and February form link; both forms were reachable and showed the expected fees.
