# Modernization Plan: SG Lagesbüttel Website

## Overview
This plan outlines the modernization of the SG Lagesbüttel website from a WordPress-based structure to a Hugo static site generator. The goal is to simplify the content model, combine related pages where appropriate, and define suitable Hugo archetypes for efficient content management.

## Current Structure Analysis
The existing WordPress site (https://sg-lagesbuettel.de) includes the following main sections:
1. **SG Lagesbüttel (Main Club Pages)**: Portfolio, Gesellschaftsspiele, Sportverbund Schwülper, Wir suchen dich als Übungsleiter*in, News aus der SG, News aus der Jugendabteilung, Veranstaltungskalender, Wir über uns, Vorstand, Vereinsunterlagen, Dorfgemeinschaftshaus.
2. **KKV-Lagesbüttel (Shooting Sports)**: Important Termine, Luftgewehr/Luftpistole/Scatt, Kleinkalibergewehr, Sportpistole, Bogenschießen, Blasrohr, Dart.
3. **SV-Lagesbüttel (General Sports)**: Important Termine, Kinder- und Jugendturnen, Gesundheitssport, Fitness, Ballsport, Kampfsport, Walking.
4. **Static Pages**: Impressum, Datenschutz, Kontakt, Downloads, Hallenbelegungsplan, etc.
5. **Forums**: Foren der SG.

The current Hugo implementation (in `/var/home/volker/Projekte/sgl-website`) already has a structure with:
- `content/kkv/`: Individual shooting disciplines.
- `content/sport/`: General sports categories.
- `content/pages/`: Static pages (Datenschutz, Downloads, Hallenbelegungsplan, Impressum, Wir über uns).
- `content/termin/`: Events.
- Archetypes: `default.md`, `kkv.md`, `termin.md`.

## Proposed Content Model
We propose to streamline the content model by combining related pages and introducing new archetypes where needed.

### 1. Club Overview (Combine Multiple Pages)
**Current**: Multiple pages for "Wir über uns", "Der geschäftsführende Vorstand", "Der erweiterte Vorstand", "Vereinsunterlagen zum Download", "Das Dorfgemeinschaftshaus".
**Proposed**: Combine into a single `club` page that includes:
- History and mission.
- Board members (both managing and extended).
- Downloads (as a section or separate page linked from the club page).
- Dorfgemeinschaftshaus information.

**Archetype Suggestion**: Create a new archetype `club.md` with fields for:
- `title`: Club name.
- `intro`: Brief introduction.
- `history`: Detailed history (optional).
- `board`: List of board members (could be a table).
- `downloads`: List of downloadable files.
- `dgh`: Information about the Dorfgemeinschaftshaus.

Alternatively, keep `default.md` for simplicity if the structure is consistent.

### 2. Sports Spartes (SV and KKV)
**Current**: Separate pages for each sport discipline under KKV and SV.
**Proposed**: Combine all disciplines under each sparte into a single page per sparte:
- **KKV Page**: Include all shooting disciplines (Blasrohr, Bogenschießen, Dart, Kleinkaliber, Luftpistole/Scatt, Sportpistole) in one page with sections.
- **SV Page**: Include all general sports (Ballsport, Fitness, Gesundheitssport, Kampfsport, Turnen, Walking) in one page.

**Rationale**: This reduces the number of pages and provides a comprehensive overview of each sparte.

**Archetype Suggestion**: Use the existing `kkv.md` archetype for KKV page (but rename to `sparte.md`?). However, the KKV archetype currently includes `emoji`, `teaser`, `intro`, `contact`, `subgroups`. The sport pages also have similar fields. We can unify them under a single archetype `sparte.md` that works for both KKV and SV.

Alternatively, keep separate archetypes for `kkv` and `sport` if the content differs significantly. But the fields are similar, so a unified archetype is better.

### 3. Events (Termine)
**Current**: Separate pages for each event (e.g., Weihnachtsfeier, Adventssingen).
**Proposed**: Keep as separate pages but use a consistent template. Alternatively, combine all events into a single calendar page with a list.

**Archetype Suggestion**: Keep `termin.md` for individual events, or create an `event-list.md` for a combined calendar.

### 4. Static Pages
**Current**: Separate pages for Impressum, Datenschutz, Downloads, Hallenbelegungsplan, Wir über uns.
**Proposed**: Combine static pages where logical:
- **Legal Pages**: Impressum and Datenschutz can remain separate but could be combined into a single "Legal" page if desired.
- **Downloads**: Could be a section within the club page or separate page.
- **Hallenbelegungsplan**: Keep as a separate page due to its specific nature.

**Archetype Suggestion**: Use `default.md` for most static pages.

### 5. News/Blog
**Current**: Not present in Hugo site (WordPress had news posts).
**Proposed**: If needed, create a `news` archetype for blog posts. However, the current site may not require a blog. The WordPress site had "News aus der SG" and "News aus der Jugendabteilung". These could be combined into a single news page or omitted if not frequently updated.

## Page Combining Strategy
1. **Combine all KKV disciplines into one KKV page**.
2. **Combine all SV disciplines into one SV page**.
3. **Combine board members, history, and Vereinsunterlagen into one club page**.
4. **Keep Hallenbelegungsplan as a separate page** (due to its dynamic nature).
5. **Combine Impressum and Datenschutz into a single legal page** (optional).
6. **Combine all events into a single calendar page** (optional).

## Hugo Archetype Recommendations
1. **`sparte.md`**: For sports sparte pages (both KKV and SV). Fields:
   - `title`: Spartename.
   - `emoji`: Emoji for the sparte.
   - `teaser`: Short description.
   - `intro`: Introduction.
   - `contact`: Contact email.
   - `subgroups`: List of subgroups (optional).
   - `image`: Image URL.
   - `weight`: Weight for ordering.

2. **`club.md`**: For the club overview page. Fields:
   - `title`: Club name.
   - `intro`: Brief introduction.
   - `history`: Historical text.
   - `board`: Table of board members.
   - `downloads`: List of downloads.
   - `dgh`: Information about Dorfgemeinschaftshaus.

3. **`termin.md`**: For individual events (unchanged).

4. **`page.md`**: For static pages (default archetype, keep as is).

5. **`news.md`**: For news posts (if needed).

We should create new archetype files for `sparte.md` and `club.md` in the `archetypes` directory.

## Implementation Roadmap
1. **Define new archetypes**: Create `sparte.md` and `club.md` in `archetypes/`.
2. **Combine content**: Merge existing sport and KKV content into single pages using the new archetypes.
3. **Merge static pages**: Combine relevant static pages into a single club page.
4. **Update templates**: Adjust templates to handle new content structure.
5. **Fix TODO items**: Address the remaining TODO items in `TODO.md` (SV tiles, Datenschutz list, Heading-Drift, Deployment, Branding).
6. **Deploy**: Ensure auto-deploy workflow is working.

## Open Questions
1. Should we keep separate pages for each subgroup within a sparte, or combine them all into one page?
2. Do we need a separate archetype for news posts?
3. How to handle the Hallenbelegungsplan page? Should it be part of the club page or separate?

## Next Steps
1. Review and approve the plan.
2. Create new archetype files.
3. Start combining content.
4. Update templates.
5. Test the site locally.

---
*Plan generated on 2026-05-31.*