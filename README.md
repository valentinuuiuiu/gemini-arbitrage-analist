# ⚽ Analiza Sportivă AI — Centru de Comandă pentru Analiză Meciuri

O aplicație Next.js (App Router, TypeScript, TailwindCSS) concepută ca centru de comandă pentru analiza tactică și statistică a meciurilor de fotbal, conectată la gateway-ul local **9router** (OpenAI-compatible) pe portul `20128`.

---

## 🚀 Caracteristici Cheie

- **Swarm de Analiză pe 4 Roluri:**
  1. 📊 **Analist Date**: Formă ultimele 5 meciuri, xG (Expected Goals), H2H.
  2. ♟️ **Tactician**: Sisteme de joc, tranziții, presing, faze fixe.
  3. 🧠 **Psycho-Fizic**: Oboseală, moral, meciuri europene, accidentări/suspendări.
  4. 🎯 **Sintezor**: Verdict ferm, probabilități matematice reale, selecții de valoare vs Superbet, Casa Pariurilor și Unibet.
- **Conectivitate 9router**:
  - Endpoint `/v1/chat/completions` (OpenAI format) cu model `gh/gpt-4o-mini` sau modele locale.
  - Health check ping live (port `20128`).
  - Fallback server-side de siguranță când 9router este offline.
- **Dashboard Sport-Tech:**
  - Verdict Card cu probabilități 1 - X - 2 (triple bar).
  - Preseturi rapide de Derby (FCSB vs CFR Cluj, Rapid vs Dinamo, Arsenal vs Chelsea, El Clásico).
  - Export Markdown instant pentru Telegram/Discord.
  - Istoric local stocat în browser (export/import JSON).

---

## 🛠️ Configurare `.env.local`

Creează fișierul `.env.local` în rădăcina proiectului:

```bash
# Gateway 9router (standard local pe port 20128)
NEXT_PUBLIC_ROUTER_URL="http://localhost:20128"
ROUTER_API_KEY="sk-9router"
ROUTER_MODEL="gh/gpt-4o-mini"

# Opțional: Cheie de fallback Gemini dacă 9router e oprit
GEMINI_API_KEY=""
```

---

## ⚡ Rulare în Dezvoltare

```bash
# Instalare dependențe
npm install

# Pornire server de dezvoltare (port 3000)
npm run dev

# Build de producție
npm run build
```

Accesează aplicația la: `http://localhost:3000`

---

## 🧪 Testare directă prin `curl`

Poți testa endpoint-ul de analiză direct din terminal:

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "liga": "SuperLiga România",
    "home": "FCSB",
    "away": "CFR Cluj",
    "date": "2026-08-30 20:30",
    "note": "Derby de titlu, Arena Națională",
    "stats": {
      "homeForm": "W-W-D-W-W",
      "awayForm": "D-W-W-L-D",
      "homeXG": "1.92",
      "awayXG": "1.35",
      "injuries": "FCSB: Olaru valid. CFR: absență flanc stâng.",
      "bookmakerOdds": {
        "bookmaker": "Superbet",
        "home": "2.15",
        "draw": "3.25",
        "away": "3.50"
      }
    }
  }'
```

### Verificare Health 9router:

```bash
curl http://localhost:3000/api/health
```
