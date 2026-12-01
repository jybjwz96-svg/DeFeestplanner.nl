# DeFeestplanner.nl

Interactieve feestplanner: kies een van de tien standaardfeesten of beschrijf je eigen feest, en krijg direct een interactieve checklist met benodigdheden en berekende aantallen, een takenlijst en een tijdlijn. Er worden bewust **nergens prijzen** getoond; productaanbevelingen leiden door naar webshops (later met affiliate-links).

## Snel starten

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # planner-, database- en migratietests (vitest)
npm run typecheck
npm run build && npm start
```

Vereist **Node.js 22.13 of nieuwer**.

**Database.** Zijn `SUPABASE_URL` en `SUPABASE_SERVICE_ROLE_KEY` ingesteld, dan gebruikt de app **Supabase** (productie, Netlify). Anders gebruikt hij een lokaal SQLite-bestand (`data/feestplanner.db`, ingebouwde `node:sqlite`) dat automatisch wordt aangemaakt. De catalogus (`src/data`) wordt in beide gevallen automatisch in de database gezet en bijgewerkt. Is de database onbereikbaar, dan vallen catalogus en feestpagina's terug op dezelfde gegevens uit de code.

Instellingen in `.env.local` (lokaal) of in Netlify:

| Variabele | Doel |
| --- | --- |
| `SUPABASE_URL` | URL van het Supabase-project. |
| `SUPABASE_SERVICE_ROLE_KEY` | Service_role-sleutel (alleen server-side; nooit delen of committen). |
| `GEMINI_API_KEY` | AI-feestassistent met Google Gemini (heeft voorrang). Bij drukte of time-out wordt uitgeweken naar een tweede model. |
| `GEMINI_MODEL` | Optioneel ander Gemini-model (standaard het snelle `gemini-flash-lite-latest`). |
| `ANTHROPIC_API_KEY` | Alternatief: AI-feestassistent met Claude. Zonder sleutel gebruikt de site de ingebouwde regel-gebaseerde assistent. |
| `NEXT_PUBLIC_AMAZON_PARTNER_TAG` | Optioneel: Amazon-partnertag, wordt als `?tag=` aan Amazon-links toegevoegd. |
| `NEXT_PUBLIC_BOL_AFFILIATE_TEMPLATE` | Optioneel: bol partnerlink-sjabloon met `{url}` op de plek van de (gecodeerde) productlink. |
| `FEESTPLANNER_DB` | Ander pad voor het SQLite-bestand (alleen zonder Supabase). |

## Supabase en Netlify instellen

1. **Tabellen aanmaken:** open in Supabase de **SQL Editor**, plak `supabase/migrations/20261201000001_init.sql` en klik **Run**. Had je de eerdere versie al uitgevoerd? Voer dan ook `20261202000001_v2.sql` uit (verwijdert prijs- en budgetkolommen en zet bestaande planningen om). Voer daarna ook `20261203000001_wenslijst.sql` uit (tabellen voor de wenslijst). Alle scripts kunnen veilig opnieuw worden uitgevoerd. Row Level Security staat aan zonder policies: alleen de server (service_role) kan bij de data.
2. **Sleutel opzoeken:** Supabase → **Project Settings → API Keys** → de `service_role`- of `sb_secret_…`-sleutel.
3. **Netlify:** **Site configuration → Environment variables** → voeg `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` en `GEMINI_API_KEY` toe (markeer de sleutels als *secret*).
4. **Deploy opnieuw** (Deploys → Trigger deploy).

## Wat zit erin

| Onderdeel | Waar |
| --- | --- |
| Homepage met sfeerfoto's, populaire feesten, stijlen, voordelen | `src/app/page.tsx` |
| 21 standaardfeesten (o.a. Koningsdag, Sinterklaas, carnaval, Pasen, vrijgezellenfeest): eigen pagina met foto, uitleg en **interactieve checklist** | `src/app/feesten/[slug]`, `src/components/checklist/PartyPlanner.tsx` |
| 22 feeststijlen (met foto of geïllustreerd patroon) | `src/data/styles.ts`, `src/components/StyleSwatch.tsx` |
| Wenslijst: gasten strepen cadeaus af, verrassingsmodus | `src/app/wenslijst`, `src/app/cadeaulijst/[token]`, `src/components/wishlist` |
| Hubpagina "Alles voor je feest" en centrale winkellijst | `src/app/alles-voor-je-feest`, `src/lib/shops.ts` |
| Cocktails en mocktails met 18+-melding | `src/app/cocktails`, `src/data/cocktails.ts` |
| Interactieve artikelenlijst (afvinken, status, aantallen, eigen artikelen) | `src/components/checklist/ChecklistBoard.tsx` |
| Lokale opslag zonder account | `src/components/checklist/useLocalPlan.ts` |
| Eigen feest samenstellen + feestassistent (Gemini, Claude of regels) | `src/components/CustomParty.tsx`, `src/lib/assistant.ts`, `src/lib/planner/analyze.ts` |
| 7 feeststijlen met kleuren, foto's en decoratie-aanbevelingen | `src/data/styles.ts`, `src/components/StylePicker.tsx` |
| Productlinks en affiliate-tracking | tabel `product_links`, `src/lib/affiliate.ts`, `src/components/ProductLinks.tsx` |
| Dashboard: voortgang, artikelen, taken (toewijzen), tijdlijn, boodschappen, delen & PDF | `src/components/dashboard/*` |
| Meekijklink (alleen lezen) en helperlink (afvinken en taken oppakken) | `src/app/gedeeld/*`, `src/app/samen/*`, `src/lib/api.ts` |
| PDF-download, printen, CSV-export van taken en artikelen | `src/lib/export/pdf.ts`, `src/components/PrintView.tsx`, `src/lib/export/csv.ts` |
| Artikelencatalogus met berekening per gastenaantal | `src/app/catalogus` |

### Artikelstatussen

Elk artikel heeft een status: **nog regelen**, **heb ik al**, **kopen**, **huren** of **niet nodig**, plus een vinkje voor **geregeld**. "Heb ik al" telt als geregeld; "niet nodig" telt niet mee. Optionele artikelen staan klaar maar uitgeschakeld: de gebruiker bepaalt zelf. Alleen-te-huur-artikelen (zoals een grote partytent) staan standaard op "huren".

### Rekenregels (`src/lib/planner/quantity.ts`)

Per artikel: `aantal = base + perGuest × gasten`, begrensd door `min`/`max` en afgerond op hele verpakkingen (`roundTo`). Daarmee zijn een vast aantal, een aantal per gast en een aantal per groep (`perGuest: 0.125` = 1 per 8 gasten) mogelijk. Bij elk artikel toont de knop "Hoe berekend?" de berekening, bijvoorbeeld *1 per 8 gasten: 50 ÷ 8 = 6,3 → 7*. Aantallen zijn handmatig aan te passen (en terug te zetten). Verder:

- **Tenten en ruimte:** met de beschikbare ruimte in m² rekent de planner uit hoeveel en welke tenten passen.
- **Complementen:** vegetarische BBQ-pakketten verlagen het aantal vleespakketten.
- **Kinderen:** kinderartikelen buiten een kinderfeest worden voor een kwart van de gasten berekend.
- **Ontbrekend en dubbel:** waarschuwing voor essentiële artikelen die ontbreken en voor dubbele artikelen; dubbele catalogusartikelen worden samengevoegd.

### Productlinks en affiliate

Productlinks staan **alleen in de database** (tabel `product_links`: `article_slug`, `provider`, `label`, `url`, `image_url`, `affiliate`, `active`, `sort`) en worden niet overschreven door de catalogus-synchronisatie. Meerdere aanbieders per artikel zijn mogelijk. Zolang een artikel geen productlink heeft, tonen we een gewone zoeklink naar Bol.com en Amazon (met de feeststijl in de zoekterm voor decoratie); er worden geen producten verzonnen. Links openen in een nieuw tabblad met `rel="noopener noreferrer nofollow sponsored"`. Affiliate-tracking voeg je toe via de omgevingsvariabelen hierboven; de disclaimer staat in de footer en bij de lijsten.

Voorbeeld (Supabase SQL Editor):

```sql
insert into product_links (article_slug, provider, label, url)
values ('lichtsnoer', 'bol', 'LED-prikkabel 10 m', 'https://www.bol.com/nl/nl/p/...');
```

## Architectuur

```
src/
  app/                 Next.js App Router (pagina's + API-routes)
  components/          UI; checklist/ (lijst, lokale opslag, opslaan) en dashboard/
  data/                Catalogus: categorieën, artikelen, feesttypes, taken, thema's, stijlen
  lib/
    db/                catalog.ts + plans.ts kiezen Supabase of SQLite; mappers.ts deelt de rij-omzetting
      supabase/        Supabase-opslag (catalogus met automatische synchronisatie, planningen)
      sqlite/          Lokale SQLite-opslag voor ontwikkeling en tests
    planner/           Pure logica: aantallen, voorstel, stijl, taken, tijdlijn, tekstanalyse, voortgang
    api.ts             Foutafhandeling, eigenaar-cookie en helper-toegang
    validation.ts      Zod-schema's met Nederlandse foutmeldingen
    affiliate.ts       Webshops, zoeklinks en affiliate-tracking
supabase/migrations/   Databaseschema (idempotent)
tests/                 Vitest: planner, database (SQLite), migraties (PGlite)
```

**Toegang zonder account:** de maker krijgt een willekeurige HttpOnly-cookie (`fp_owner`) en kan alles wijzigen. Een **helperlink** (`/samen/<token>`) laat anderen artikelen afvinken, de status kiezen en taken op hun naam zetten; een **meekijklink** (`/gedeeld/<token>`) is alleen lezen. De API controleert dit per veld. De helperlink is te vernieuwen (de oude vervalt dan). De opzet is geschikt om later accounts toe te voegen: eigenaarschap zit op één plek (`owner_id`).

## Uitbreiden

- **Nieuw feesttype:** object toevoegen aan `src/data/partyTypes.ts` (artikelen met prioriteit en voorwaarden, taken, passende stijlen, foto).
- **Nieuw artikel:** regel in `src/data/articles.ts`; nieuw icoon? Draai `npm run gen:icons`.
- **Nieuwe feeststijl:** object in `src/data/styles.ts` (kleuren, foto's óf een `motif`-patroon, decoratie-artikelen, zoekwoord).
- **Nieuwe winkel:** regel in `src/lib/shops.ts`. Vul `search` alleen in als je het zoekadres van de winkel zelf hebt gecontroleerd; anders zoekt de site via Google binnen hun website.
- **Nieuw thema voor de assistent:** regel in `src/data/themes.ts`.

Sfeerfoto's komen van [Unsplash](https://unsplash.com/license) (vrije licentie).
