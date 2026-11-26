# Pasupathuru Voter Directory (2026)

A Vite + React app for browsing the Pasupathuru Gram Panchayat 2026 electoral roll.

## Features
- Search by voter name (Latin transliteration or original Telugu), voter ID, serial number, house number, and relative name.
- Filter by ward, gender, age range, and house number.
- Sort by serial number, name, or age.
- Pagination (25 records per page).
- Export the currently filtered records as JSON or CSV.
- Shows the original Telugu voter name under the Latin transliteration.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build:

```bash
npm run build
npm run preview
```

## Data
- `src/data/voters.json`: 1,895 extracted voter records.
- `src/data/metadata.json`: source and roll summary.

Names are transliterated from Telugu into Latin script; proper names are not semantically translated. Original Telugu spellings are retained in `sourceNameTelugu` and `sourceRelativeNameTelugu`. Verify against the original PDF before official use, as OCR/source spelling errors may exist.

## Source summary
- Gram Panchayat: Pasupathuru
- District: Chittoor
- Mandal: Gangavaram
- Assembly Constituency: 174 - Palamaneru
- Published: 15 April 2026
- Total: 1,895 (925 male, 970 female)
