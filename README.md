# AI Safety Map NL

An interactive map of everything AI-safety related in the Netherlands: research groups, universities and
universities of applied sciences (hogescholen), ELLIS units, government bodies and regulators, think tanks,
civil society, student groups, companies, compute and funders. Built by and for
[SAIN — Safe AI Netherlands](https://safeainetherlands.org).

**Open the map:** https://tjebbehb.github.io/sain-ai-safety-map/

The map has one clear use inside SAIN: finding the strongest collaborators for each chapter, in particular for the
new chapters in **The Hague & Delft** and **Eindhoven**. See
[docs/strategic-collaborators.md](docs/strategic-collaborators.md) for the ranked lists.

## What you can do with it

- **Explorer → Map**: all organisations on a map of the Netherlands, clustered by place and coloured by AI-safety
  pillar or by actor group. Click a dot for the organisation's profile: what it does, why it matters for AI safety,
  its relevant groups, labs and lectorates, key projects, sources, and how a SAIN chapter could work with it.
- **Explorer → Network**: the ties between organisations (partnerships, funded consortia, joint research,
  shared initiatives) as a network, with clusters named after their best-connected organisation.
- **Filters**: by pillar, actor group, organisation type, stage, city, **SAIN chapter region**, number of
  connections and connection type.
- **Statistics**:
  - *Strategic partners*: per SAIN chapter region, organisations ranked into core partners, strong partners and
    relevant contacts, each with a concrete collaboration idea;
  - *Super-connectors*: organisations with the most distinct partners in the map;
  - *Top collaborations*: organisations by recorded collaborations, with their main partners.
- **Events**: describe an event (e.g. "an interpretability hackathon in Delft") and the planner proposes a balanced
  line-up of organisations, with the best-fitting group per organisation and the reason it was picked. The briefing
  can be copied as Markdown.
- English and Dutch interface, light and dark mode.

## The taxonomy

**Pillars** (one per organisation): Alignment & Interpretability · Trustworthy & Robust AI · AI Security & Defence ·
Evaluation, Audit & Standards · Governance, Policy & Law · Regulation & Oversight · Ethics & Society ·
Compute & Infrastructure · Field-building & Education · Advocacy & Existential Risk · Funding & Programmes.

**Actor groups**: Knowledge institutions · Civil society & networks · Government · Industry · Funders.

**Domains** (several per organisation, used for search and event matching): 30 AI-safety domains from alignment and
interpretability to compute governance, the EU AI Act and military AI (see `src/lib/aiSafety.ts`).

**SAIN chapter regions**: every organisation belongs to the nearest chapter city within 70 km — Groningen, Amsterdam,
Utrecht (active chapters), The Hague & Delft and Eindhoven (new chapters, being set up) — or to "elsewhere in NL".

**Strategic tiers**: within each region, organisations are scored on AI-safety relevance, the kind of organisation
(for a chapter, universities, hogescholen, ELLIS units and student groups weigh most), whether a concrete
collaboration idea exists, and network position; The Hague gets a bonus for policy organisations and Eindhoven for
compute and semiconductors. The top ~20% are *core partners*, the next ~30% *strong partners*. Manual overrides live
in `data/curation.json`.

## Data

Everything comes from public sources (organisations' own websites, programme and project pages, news), collected in
December 2026. The map is organisation-level only: it holds no personal data and names no individuals.

**Current dataset:** 391 organisations — 162 knowledge institutions (all 14 research universities, 17 universities of
applied sciences, 90 research groups, labs, lectorates and centres, 3 ELLIS units and 10 research institutes), 95
civil-society organisations, networks and communities (including 26 student groups and study associations and the SAIN
chapters), 60 government bodies (ministries, regulators, inspectorates, advisory councils, defence, provinces and
municipalities), 57 companies and 17 funders — with 753 sourced ties between them and 50 international partners.

**Known gaps:** both research rounds ran into search limits towards the end, so some smaller groups will be missing;
inactive student groups were left out; several founding years and sizes are unknown; and
organisations whose street address could not be confirmed sit near their city centre (marked *approximate*).
Organisations without any fixed location (e.g. national networks) are in the *Nationwide* bubble at sea.

```
data/research/*.json        raw research per scope (universities, hogescholen, government, civil society, industry, hand-curated)
data/organizations.json     curated master list: organisations, relationships, international partners  ← edit this
data/curation.json          manual overrides: strategic tiers, chapter notes, exclusions, coordinates, extra ties
data/geocode_cache.json     cached coordinates
scripts/merge_research.py   merges raw research into data/organizations.json (one-off)
scripts/build_data.py       compiles the master list into public/data/*.json
scripts/export_partners.py  writes docs/strategic-collaborators.md
public/data/                compiled files the app loads (generated — do not edit)
```

To add or correct an organisation, edit `data/organizations.json` (or add an override to `data/curation.json`) and run:

```bash
npm run data
python3 scripts/export_partners.py
```

`build_data.py` geocodes new addresses with the [PDOK Locatieserver](https://www.pdok.nl/) (the Dutch government's
free geocoder, no key needed) and caches the result; `npm run data:offline` uses only cached coordinates.

## Run it yourself

```bash
npm install
npm run dev
```

```bash
npm run build
```

The build in `dist/` is a static site that works under a sub-path, so it can be served from GitHub Pages
(e.g. with the `gh-pages` package or a Pages workflow that publishes `dist/`).

The basemap uses [OpenFreeMap](https://openfreemap.org) (OpenStreetMap data, no API key). To use another style, set
`VITE_MAP_STYLE_LIGHT` and `VITE_MAP_STYLE_DARK` in a `.env` file. Province and national borders come from CBS via PDOK.

## Origin

This is an adaptation of [vingerhoed/Mapyomap-Public](https://github.com/vingerhoed/Mapyomap-Public), the public
explorer of the Energy Innovation Ecosystem study for the Province of South Holland. The application code is reused
largely as is; this edition

- replaces the energy-transition dataset, sectors and statistics with an AI-safety dataset and taxonomy;
- covers the whole of the Netherlands instead of South Holland, with SAIN chapter regions instead of energy hubs;
- uses SAIN's colours, typefaces (Poppins, League Spartan) and logos;
- keeps English and Dutch and drops German, French and Spanish;
- switches off the generated organisation dossiers, event reports and invitation emails (their templates were written
  for the energy study; see `ENABLE_REPORTS` in `src/lib/publicEdition.ts`).

The upstream repository has no licence file.

## Status

Working tool for SAIN. Tiers and collaboration ideas are suggestions to start conversations, not endorsements, and the
dataset will have gaps: corrections are welcome.
