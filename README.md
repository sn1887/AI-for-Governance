# AI for Governance

Tools, APIs, and data sources for civic technology and legislative transparency in Germany.

---

## API & Data Sources

A curated directory of government APIs, open data portals, and civic tech projects across all levels of German government - federal, state, and municipal.

---

### Federal (Bund)

#### DIP - Dokumentations- und Informationssystem für Parlamentsmaterialien

- **URL:** https://search.dip.bundestag.de/api/v1/
- **Type:** REST API (JSON/XML)
- **Auth:** API key required (request via parlamentsdokumentation@bundestag.de)
- **Data:** Bills (Drucksachen), plenary protocols, legislative procedures (Vorgänge), MP data, committee activities
- **Docs:** SwaggerUI at API endpoint; [info sheet (PDF)](https://dip.bundestag.de/documents/informationsblatt_zur_dip_api.pdf)
- **Wrappers:** Python packages `bundestag-api` and `de-dip-bundestag`

#### Abgeordnetenwatch

- **URL:** https://www.abgeordnetenwatch.de/api
- **Type:** REST API (JSON)
- **Auth:** None
- **License:** CC0 1.0
- **Data:** Politician profiles, voting records, side activities, election results, constituency data
- **Coverage:** Bundestag + all 16 Landtage + European Parliament
- **Pagination:** 100 items default, max 1,000

#### bundestag.io (Demokratie-Live / DEMOCRACY e.V.)

- **URL:** https://github.com/demokratie-live/bundestag.io
- **Type:** GraphQL API (scrapes DIP continuously)
- **Auth:** None (self-hosted, requires MongoDB + Node.js)
- **Data:** Real-time parliamentary information
- **Also:** TypeScript SDK for the official DIP API at https://github.com/demokratie-live/bt-dip-sdk

#### Open Legal Data

- **URL:** https://de.openlegaldata.io/
- **Type:** REST API
- **Auth:** Optional (some endpoints require registration)
- **Data:** Court decisions (Urteile), laws and statutes (Gesetze)
- **Extras:** Interactive schema explorer, bulk downloads via Hugging Face

#### gesetze (Bundestag GitHub)

- **URL:** https://github.com/bundestag/gesetze
- **Type:** Git repository (Markdown, sourced from XML)
- **Auth:** None
- **Data:** All German federal laws and regulations currently in force
- **Note:** Not legally authoritative; official versions in the printed Bundesgesetzblatt

#### Bundesgesetzblatt

- **URL:** https://www.recht.bund.de/
- **Type:** Email notification service
- **Auth:** Free signup
- **Data:** New law promulgation notices
- **Note:** Since Jan 1, 2023 the electronic version is the official/authentic publication

#### N-Lex RSS

- **URL:** https://n-lex.europa.eu/n-lex/legis_de/
- **Type:** RSS feed
- **Data:** New German federal law provisions (up to 6 months from entry into force)
- **Source:** EU N-Lex database

#### GovData

- **URL:** https://www.govdata.de/
- **Type:** CKAN metadata catalog with REST API
- **Auth:** None for most queries
- **Data:** 120,000+ datasets across all government levels (federal, state, municipal)

#### bund.dev / bundesAPI

- **URL:** https://bund.dev/ / https://github.com/bundesapi
- **Type:** OpenAPI 3 documentation
- **Auth:** Varies per API
- **Data:** Community-curated directory of 30+ federal ministry APIs
- **Note:** Community-driven, not an official government service

#### FragDenStaat

- **URL:** https://fragdenstaat.de/
- **Type:** Web platform + API
- **Auth:** None
- **Data:** FOIA requests, Bundestag expert opinions, government document access
- **Campaign:** FragDenBundestag for targeted parliamentary document requests

#### Parlamentsspiegel

- **URL:** https://www.parlamentsspiegel.de/
- **Type:** Web search interface
- **Auth:** None
- **Data:** Parliamentary papers (Drucksachen), debate protocols, official gazettes from all 16 state parliaments + Bundestag

---

### State (Länder)

#### Cross-State Tools

| Source | URL | Type | Data |
|--------|-----|------|------|
| **Abgeordnetenwatch** | [abgeordnetenwatch.de/api](https://www.abgeordnetenwatch.de/api) | REST JSON, no auth | All 16 Landtage - politicians, votes, mandates |
| **dokukratie** (OKF) | [github.com/okfde/dokukratie](https://github.com/okfde/dokukratie) | Scraper -> PDF + JSON | Parliamentary documents from all 16 states |
| **Parlamentsspiegel** | [parlamentsspiegel.de](https://www.parlamentsspiegel.de/) | Web search | Drucksachen, protocols, gazettes from all states |

#### Per-State Parliamentary Systems

| State | System | Access | Notes |
|-------|--------|--------|-------|
| **Baden-Württemberg** | daten.bw | [Open data portal](https://www.daten-bw.de/) | Limited legislative data |
| **Bayern** | Landtag web portal | [bayern.landtag.de](https://www.bayern.landtag.de/) | No API; dokukratie covers documents |
| **Berlin** | PARDOK | [parlament-berlin.de/dokumente/open-data](https://www.parlament-berlin.de/dokumente/open-data) | Daily XML metadata exports |
| **Brandenburg** | Document search | [landtag.brandenburg.de](https://www.landtag.brandenburg.de/) | Web only, no API |
| **Bremen** | brema archive | [brema.suub.uni-bremen.de](https://www.brema.suub.uni-bremen.de/) | Digitized records 1823-1999, no API |
| **Hamburg** | Bürgerschaft portal | [hamburgische-buergerschaft.com](https://www.hamburgische-buergerschaft.com/) | No public API |
| **Hessen** | StarWeb LIS | [starweb.hessen.de/starweb/LIS/](https://starweb.hessen.de/starweb/LIS/) | Queryable interface, documents since 1946 |
| **Mecklenburg-Vorpommern** | Parlamentsdatenbank | Web search | 60,000+ entries since 1990, no API |
| **Niedersachsen** | Landtag portal | [landtag-niedersachsen.de](https://www.landtag-niedersachsen.de/) | No API |
| **Nordrhein-Westfalen** | Landtag portal | [landtag.nrw.de](https://www.landtag.nrw.de/) | No API |
| **Rheinland-Pfalz** | OPAL | [dokumente.landtag.rlp.de](https://dokumente.landtag.rlp.de/) | Document server |
| **Saarland** | Landtag portal | [landtag-saar.de](https://www.landtag-saar.de/) | No API |
| **Sachsen** | EDAS | [landtag.sachsen.de](https://www.landtag.sachsen.de/) | Documents + protocols since 1990, no direct API |
| **Sachsen-Anhalt** | Landtag portal | [landtag.sachsen-anhalt.de](https://www.landtag.sachsen-anhalt.de/) | No API |
| **Schleswig-Holstein** | LIS-SH | [landtag.ltsh.de/parlament/plon/](https://www.landtag.ltsh.de/parlament/plon/) | Queryable interface |
| **Thüringen** | parldok | [parldok.thueringer-landtag.de/parldok](https://parldok.thueringer-landtag.de/parldok) | Queryable, documents since 1990 |

---

### Municipal (Kommunal)

#### Standards and Aggregators

##### OParl

- **URL:** https://oparl.org/
- **Type:** JSON API specification (v1.1, June 2018)
- **Data:** Council decisions, motions, agendas, protocols, organizations, people
- **Maintained by:** Open Knowledge Foundation Deutschland + Vitako e.V.
- **Note:** THE standard for Ratsinformationssysteme - adoption varies by city

##### Poliscope

- **URL:** https://poliscope.de/
- **Type:** REST JSON API
- **Auth:** Contact for API access
- **Data:** Crawls and normalizes data from ~90% of German municipal council systems (11,000+ municipalities)
- **Features:** Searchable by region, time, topic

##### Meine Stadt Transparent

- **URL:** https://github.com/meine-stadt-transparent/meine-stadt-transparent
- **Type:** Open-source platform (imports via OParl)
- **Data:** Full-text search over council data, documents, motions, agendas
- **Deployed in:** Münster, Krefeld, Ladbergen, Lahr, others

##### Politik bei uns

- **URL:** https://politik-bei-uns.de/
- **Type:** OParl aggregator
- **Data:** 27 NRW municipalities
- **Status:** Unmaintained

##### Deutschland API

- **URL:** https://deutschland-api.dev/
- **Type:** REST API
- **Auth:** None
- **Data:** Aggregates various German public data sources into unified interface

#### City Open Data Portals

| City | Portal | API | Council Data |
|------|--------|-----|--------------|
| **Berlin** | [daten.berlin.de](https://daten.berlin.de/) | CKAN `/api/3/action/` | General city data |
| **München** | [opendata.muenchen.de](https://opendata.muenchen.de/) | CKAN API | Council via [muenchen-transparent.de](https://www.muenchen-transparent.de/) |
| **Köln** | [offenedaten-koeln.de](https://offenedaten-koeln.de/) | CKAN + OParl | Council via [ratsinformation.stadt-koeln.de](https://ratsinformation.stadt-koeln.de/) |
| **Hamburg** | [transparenz.hamburg.de](https://transparenz.hamburg.de/) | CKAN API (v2) | General transparency portal |
| **Leipzig** | [opendata.leipzig.de](https://opendata.leipzig.de/) | OParl | Council organizations, proposals, sessions |
| **Dresden** | [oparl.dresden.de](https://oparl.dresden.de/) | OParl | Also mirrored on [GitHub](https://github.com/offenesdresden/dresden-ratsinfo) |

---

### Coverage Gaps

- **Federal:** Well-covered. DIP API + Abgeordnetenwatch handle most use cases.
- **State:** Patchy. Berlin (XML exports) and Hessen (StarWeb) are best. Most states have no public API - dokukratie scraper fills part of the gap.
- **Municipal:** Depends entirely on whether a city implements OParl. Poliscope has the broadest coverage but requires API access. Many smaller municipalities have no digital access at all.
- **Unified alerting:** No single service exists that tracks legislative changes across all three levels. Building one would require combining DIP API (federal) + dokukratie (state) + OParl/Poliscope (municipal).
