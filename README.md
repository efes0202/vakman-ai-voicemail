# VakmanAI — AI-voicemail & backoffice (Demo)

Klikbaar, statisch webprototype voor zelfstandige vakmensen. Startsector: **Loodgieter (Sanitair & Verwarming)** in regio Antwerpen. Met de sectorschakelaar ziet u hoe hetzelfde systeem uitbreidt naar **Elektricien** en **HVAC**.

> **Demo / Simulatie** — fictieve klanten, gesprekken en bedragen. Geen echte telefonie, geen API-keys, geen tokenkosten.

Live (GitHub Pages): [https://efes0202.github.io/vakman-ai-voicemail/](https://efes0202.github.io/vakman-ai-voicemail/)

## Wat u kunt klikken

1. **Inbox** — KPI’s, *+ Simuleer gemiste oproep* (4 Vlaamse scenario’s), transcript, urgentie, onderdelen, acties.
2. **Agenda** — weekplanning + wachtlijst. Annuleer een klus: AI matcht de beste wachtklant, sms’t, en met 1 klik is het gat gevuld.
3. **Facturen** — concept door AI na *Afgerond*, 6% vs 21% btw, herinneringen, CSV en Peppol/UBL-preview.
4. **Klanten** — zoeken, bouwjaar, ketel/toestel, historiek, AI-berichten.
5. **Instellingen** — doorschakelen via Proximus/Telenet/Orange, tarieven, spoedregels, **Reset demo**.

Status blijft bewaard in `localStorage`.

## Lokaal starten

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173/`. Relatieve paden werken ook onder `/vakman-ai-voicemail/`.

## Tests

```bash
npm test
```

## GitHub Pages

`.github/workflows/pages.yml` publiceert `main` via `actions/configure-pages`, `actions/upload-pages-artifact` en `actions/deploy-pages`.

Eenmalig in de repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Daarna rolt elke push naar `main` uit naar de live URL.
