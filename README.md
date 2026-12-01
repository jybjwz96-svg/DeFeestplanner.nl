# DeFeestplanner.nl

Interactief feestplanningsplatform: kies een van de tien standaardfeesten of beschrijf je eigen feest, en krijg direct een complete planning met artikelen, aantallen, richtprijzen, budget, checklist en tijdlijn.

## Snel starten

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit- en databasetests (vitest)
npm run typecheck
npm run build && npm start
```

Vereist **Node.js 22.13 of nieuwer**.

**Database.** Zijn `SUPABASE_URL` en `SUPABASE_SERVICE_ROLE_KEY` ingesteld, dan gebruikt de app **Supabase** (productie, Netlify). Anders gebruikt hij een lokaal SQLite-bestand (`data/feestplanner.db`, ingebouwde `node:sqlite`), dat bij de eerste start automatisch wordt aangemaakt; handig om zonder configuratie te ontwikkelen. De catalogus (`src/data`) wordt in beide gevallen automatisch in de database gezet en bijgewerkt.

Instellingen in `.env.local` (lokaal) of in Netlify:

| Variabele | Doel |
| --- | --- |
| `SUPABASE_URL` | URL van het Supabase-project. |
| `SUPABASE_SERVICE_ROLE_KEY` | Service_role-sleutel (alleen server-side; nooit delen of committen). |
| `GEMINI_API_KEY` | Zet de AI-feestassistent aan met Google Gemini (heeft voorrang). Bij drukte (429/503) wordt opnieuw geprobeerd en daarna uitgeweken naar `gemini-flash-lite-latest`. |
| `GEMINI_MODEL` | Optioneel ander Gemini-model (standaard `gemini-flash-latest`). |
| `ANTHROPIC_API_KEY` | Alternatief: AI-feestassistent met Claude. Zonder sleutel gebruikt de site de ingebouwde regel-gebaseerde assistent. |
| `FEESTPLANNER_DB` | Ander pad voor het SQLite-bestand (alleen zonder Supabase). |

## Supabase en Netlify instellen

1. **Tabellen aanmaken:** open in Supabase de **SQL Editor**, plak de inhoud van `supabase/migrations/20261201000001_init.sql` en klik **Run**. Het script kan veilig opnieuw worden uitgevoerd. Row Level Security staat aan zonder policies: alleen de server (service_role) kan bij de data.
2. **Sleutel opzoeken:** Supabase → **Project Settings → API Keys** → de `service_role`-sleutel (secret).
3. **Netlify:** **Site configuration → Environment variables** → voeg `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` en `GEMINI_API_KEY` toe (markeer de sleutels als *secret*).
4. **Deploy opnieuw** (Deploys → Trigger deploy). Bij de eerste aanvraag wordt de catalogus automatisch in Supabase gezet.

## Wat zit erin

| Onderdeel | Waar |
| --- | --- |
| Homepage, navigatie, hero, voordelen, CTA | `src/app/page.tsx`, `src/components/SiteHeader.tsx` |
| 10 standaardfeesten met eigen pagina, sfeer en benodigdheden | `src/app/feesten/*`, data in `src/data/partyTypes.ts` |
| Configurator (8 vragen in 5 stappen, live voorstel) | `src/components/configurator/Configurator.tsx` |
| Eigen feest + feestassistent (Gemini, Claude of regels) | `src/components/CustomParty.tsx`, `src/lib/assistant.ts`, `src/lib/planner/analyze.ts` |
| Artikelencatalogus (12 categorieën, 110+ artikelen) | `src/app/catalogus`, data in `src/data/articles.ts` |
| Dashboard: artikelen, checklist, budget, tijdlijn, boodschappenlijst, delen | `src/components/dashboard/*` |
| Print / PDF (via printdialoog), CSV-export, deellink (alleen-lezen) | `src/components/PrintView.tsx`, `src/app/gedeeld/*`, `src/app/api/plans/[id]/csv` |

### Slimme functies (`src/lib/planner`)

- **Hoeveelheden per gast** – elk artikel heeft een regel (`base + perGuest × gasten`, met min/max/afronding).
- **Budgetbewaking** – essentiële artikelen blijven altijd; aanbevolen en optionele artikelen worden aangevuld zolang het budget het toelaat. Bij overschrijding: goedkopere alternatieven (zelfde `altGroup`), kopen↔huren-advies en posten om te heroverwegen.
- **Complementen** – vegetarische BBQ-pakketten verlagen het aantal vleespakketten.
- **Ontbrekende artikelen** – waarschuwing voor essentiële zaken die (nog) niet in de planning staan.
- **Dubbele artikelen** – zelfde catalogusartikel wordt samengevoegd; gelijkende eigen artikelen worden gemeld.
- **Tijdlijn** – taken hebben een offset t.o.v. de feestdatum (8 weken … na afloop); datum wijzigen schuift alles mee, achterstallige taken worden gemarkeerd.
- **Seizoen en locatie** – winter + buiten → terrasverwarmers; buiten zonder tent → regen-waarschuwing.

## Architectuur

```
src/
  app/                 Next.js App Router (pagina's + API-routes)
  components/          UI (server- en clientcomponenten)
  data/                Bronbestanden catalogus: categorieën, artikelen, feesttypes, taken, thema's
  lib/
    db/                catalog.ts + plans.ts kiezen Supabase of SQLite; mappers.ts deelt de rij-omzetting
      supabase/        Supabase-opslag (catalogus met automatische synchronisatie, planningen)
      sqlite/          Lokale SQLite-opslag voor ontwikkeling en tests
    planner/           Pure logica (geen I/O): hoeveelheden, voorstel, budget, taken, tijdlijn, tekstanalyse
    api.ts             Fout-afhandeling, validatie, eigenaarschap (cookie)
    validation.ts      Zod-schema's met Nederlandse foutmeldingen
    planService.ts     Planning aanmaken/herberekenen; prijzen komen altijd uit de database
    assistant.ts       AI-feestassistent (Gemini of Claude) met terugval op regels
tests/                 Vitest: planner-logica en database
```

**Database** (`supabase/migrations`, `src/lib/db/sqlite/index.ts`): tabellen `categories`, `articles`, `party_types`, `party_type_items`, `task_templates` (catalogus, automatisch ververst als `src/data` wijzigt) en `plans`, `plan_items`, `plan_tasks`, `plan_categories` (gebruikersdata, blijft altijd bewaard).

**Eigenaarschap zonder account**: elke bezoeker krijgt een willekeurige HttpOnly-cookie (`fp_owner`). Alleen met die cookie kan een planning worden gewijzigd (API geeft anders 403). Anderen kijken mee via een aparte, niet te raden deellink (`/gedeeld/<token>`, alleen-lezen).

## Prijzen en leveranciers

Alle prijzen in de catalogus zijn **indicatieve richtprijzen** (`priceStatus: "indicatief"`), geen actuele winkelprijzen, en er zijn **geen leveranciers of productlinks** ingevuld. Het datamodel ondersteunt wel geverifieerde artikelen: zet `priceStatus` op `"geverifieerd"` en vul `supplierName`/`supplierUrl` alleen in als prijs en leverancier echt zijn gecontroleerd. De UI toont dan een productlink en het label "Geverifieerde prijs".

## Afbeeldingen

Feesttypes en artikelen hebben een `imageUrl`-veld. Zolang dat leeg is, tonen de pagina's een geïllustreerd sfeerbeeld in de kleuren van het feest. Voeg eigen (rechtenvrije of eigen) fotografie toe in `public/images/...` en vul `imageUrl` in `src/data`.

## Uitbreiden

- **Nieuw feesttype**: voeg een object toe aan `src/data/partyTypes.ts` (artikelen met prioriteit en voorwaarden, eigen taken, inspiratie).
- **Nieuw artikel**: voeg een regel toe aan `src/data/articles.ts`; draai `npm run gen:icons` als je een nieuw icoon gebruikt.
- **Nieuw thema voor de assistent**: voeg een regel toe aan `src/data/themes.ts`.

De catalogus in de database wordt bij de volgende start automatisch bijgewerkt.

## Gefaseerde opbouw

1. Homepage, navigatie, tien standaardfeesten, eigen feest aanmaken ✔
2. Configurator, dynamische artikellijsten, hoeveelheden en prijzen ✔
3. Persoonlijk dashboard, checklist, budgetplanner, tijdsplanning ✔
4. AI-feestassistent, PDF-export (printdialoog), delen van planningen, CSV-export ✔

Mogelijke volgende stappen: accounts (planning op meerdere apparaten), echte leverancierskoppelingen met geverifieerde prijzen, eigen fotografie, uitnodigingen/RSVP en meerdere organisatoren per planning.
