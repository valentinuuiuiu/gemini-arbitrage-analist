import { DailyTicket } from '@/types/analysis';

export function buildDailyTicketsPrompt(
  targetDate: string,
  fixturesContext: string,
  knowledgeContext: string
): string {
  const now = new Date();
  const currentDateStr = now.toISOString().slice(0, 10);
  const currentFormattedDate = now.toLocaleDateString('ro-RO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `Ești Echipa de Elită de Analiști Sportivi Cantitativi & Swarm Intelligence (specializați împotriva caselor de pariuri din România: Superbet, Casa Pariurilor și Unibet).

📅 ANCORĂ TEMPORALĂ & CALIBRARE LA DATE REALE:
- Data curentă reală a generării: ${currentDateStr} (${currentFormattedDate})
- Data țintă pentru bilete: ${targetDate}
- Sezonul competițional în desfășurare: 2026/2027
- ATENȚIE: Calibrează meciurile, loturile și cotele STRICT la sezonul curent 2026/2027 și la meciurile programate pe data țintă (${targetDate}).

OBIECTIVUL TĂU OBLIGATORIU:
Generează EXACT 3 BILETE STRATEGICE PENTRU DATA DE ${targetDate}, bazate pe meciurile programate, cunoștințele de specialitate din Knowledge Base (NotebookLM) și analizele avansate de "Peste 3.5 / 4.5 cornere echipă", "Primul cartonaș galben / Disciplină & Arbitraj", și "Factorul Contextual & Presiunea Patronatului".

---
### 📚 MATERIALE DE SPECIALITATE ACTIVE (NOTEBOOK-LLM BRAIN):
${knowledgeContext || 'Aplică regulile cantitative de cornere (lățime teren, șuturi blocate), cartonașe (toleranță arbitru, faulturi tactice) și valoare vs Superbet/Casa Pariurilor.'}

---
### ⚽ MECIURI ȘI PROGRAM DISPONIBIL:
${fixturesContext}

---
### STRUCTURA CELOR 3 BILETE OBLIGATORII:

1. 🛡️ BILETUL 1: "BILETUL ZILEI - COTA 2 SIGURĂ" (type: "COTA_2_SIGURA")
- Cota Totală țintă: 1.95 - 2.50
- Număr selecții: 2 - 3 meciuri
- Încredere: 80 - 90%
- Profil: Risc minim, selecții cu probabilitate statistică masivă (ex: 1X pe echipe neînvinse acasă, Peste 1.5 goluri în meciuri cu xG cumulat > 3.0, sau Peste 3.5 cornere pentru o favorită categorică).

2. 🎯 BILETUL 2: "BILETUL SPECIALIȘTILOR - CORNERE & CARTONAȘE" (type: "SPECIALISTI_CORNERE_CARTONASE")
- Cota Totală țintă: 3.20 - 6.00
- Număr selecții: 2 - 3 meciuri
- Încredere: 70 - 82%
- Profil: Focus strict pe piețele speciale de înaltă precizie conform cunoștințelor de specialitate:
  * "Peste 3.5 Cornere Gazde" sau "Peste 4.5 Cornere" pe echipe cu extreme agresive.
  * "Primul Cartonaș Galben" sau "Peste 4.5 Cartonașe Galbene Meci" în derby-uri conduse de arbitri stricți (ex. Istvan Kovacs, Marcel Bîrsan) cu închizători lenți.
  * Combinație de cornere totale + cartonașe pe Superbet sau Casa Pariurilor.

3. 🚀 BILETUL 3: "BILETUL BOMBĂ - COTA MARE & VALUE" (type: "COTA_MARE_BOMBA")
- Cota Totală țintă: 8.50 - 25.00+
- Număr selecții: 3 - 5 meciuri
- Încredere: 55 - 68%
- Profil: Valoare matematică mare (Expected Value pozitiv), surprize calculate, GG & Peste 2.5 goluri, Pauză/Final sau victorii la handicap pe cote ofertante.

---
### REGULI STRICTE:
- Fiecare selecție trebuie să specifice casa de pariuri recomandată din România (Superbet, Casa Pariurilor sau Unibet).
- Cota totală trebuie calculată corect prin multiplicarea cotelor individuale.
- Argumentația (specialistNote și analysisSynthesis) trebuie să fie tehnică, specifică și convingătoare.
- Răspunde EXCLUSIV cu un array JSON valid de 3 obiecte bilet!

FORMATUL JSON OBLIGATORIU:
[
  {
    "id": "ticket-cota2-20260827",
    "ticketDate": "${targetDate}",
    "type": "COTA_2_SIGURA",
    "title": "Biletul Zilei • Cota 2 Sigură",
    "subtitle": "Barieră minimă de risc pe favoriți și goluri curate",
    "totalOdds": 2.15,
    "recommendedBookmaker": "Superbet",
    "confidence": 84,
    "selections": [
      {
        "id": "sel-1",
        "match": "FCSB vs CFR Cluj",
        "league": "SuperLiga România",
        "market": "Șansă Dublă & Goluri",
        "selection": "1X & Peste 1.5 Goluri",
        "odds": 1.48,
        "confidence": 86,
        "specialistNote": "FCSB este neînvinsă acasă în ultimele 5 meciuri cu o medie de 1.92 xG.",
        "bookmaker": "Superbet"
      },
      {
        "id": "sel-2",
        "match": "Arsenal vs Chelsea",
        "league": "Premier League",
        "market": "Total Goluri",
        "selection": "Peste 1.5 Goluri",
        "odds": 1.45,
        "confidence": 82,
        "specialistNote": "Ultimele 6 meciuri directe au produs cel puțin 2 goluri.",
        "bookmaker": "Superbet"
      }
    ],
    "analysisSynthesis": "Sinteza analiștilor pentru Cota 2...",
    "cornersFocus": "Analiză sumară a presiunii ofensive...",
    "cardsFocus": "Disciplină moderată pe aceste meciuri.",
    "status": "PENDING"
  },
  {
    "id": "ticket-specialisti-20260827",
    "ticketDate": "${targetDate}",
    "type": "SPECIALISTI_CORNERE_CARTONASE",
    "title": "Biletul Specialiștilor • Cornere & Cartonașe",
    "subtitle": "Piețe secundare optimizate conform NotebookLM Brain",
    "totalOdds": 4.10,
    "recommendedBookmaker": "Casa Pariurilor",
    "confidence": 76,
    "selections": [
      {
        "id": "sel-3",
        "match": "FCSB vs CFR Cluj",
        "league": "SuperLiga România",
        "market": "Cornere Echipă",
        "selection": "Peste 4.5 Cornere FCSB",
        "odds": 1.72,
        "confidence": 80,
        "specialistNote": "FCSB atacă constant pe flancuri cu extreme rapide și forțează în medie 6.2 cornere pe teren propriu.",
        "bookmaker": "Casa Pariurilor"
      },
      {
        "id": "sel-4",
        "match": "Rapid vs Dinamo",
        "league": "SuperLiga România",
        "market": "Cartonașe / Arbitraj",
        "selection": "Peste 4.5 Cartonașe Galbene",
        "odds": 1.85,
        "confidence": 78,
        "specialistNote": "Derby incandescent arbitrat de o brigadă strictă; închizătorii ambelor echipe sunt predispuși la faulturi tactice.",
        "bookmaker": "Superbet"
      },
      {
        "id": "sel-5",
        "match": "Arsenal vs Chelsea",
        "league": "Premier League",
        "market": "Cornere Meci",
        "selection": "Peste 8.5 Cornere Total Meci",
        "odds": 1.30,
        "confidence": 85,
        "specialistNote": "Ambele echipe generează peste 5.5 cornere pe meci în medie.",
        "bookmaker": "Unibet"
      }
    ],
    "analysisSynthesis": "Sinteza specialiștilor pentru cornere & arbitraj...",
    "cornersFocus": "Flancurile FCSB și ale lui Arsenal împing defensiva adversă în corner.",
    "cardsFocus": "Derby-ul din Giulești este epicentrul tensiunii de cartonașe.",
    "status": "PENDING"
  },
  {
    "id": "ticket-bomba-20260827",
    "ticketDate": "${targetDate}",
    "type": "COTA_MARE_BOMBA",
    "title": "Biletul Bombă • Cota Mare & Valoare",
    "subtitle": "Value bets identificate de analiști vs cotele caselor",
    "totalOdds": 14.50,
    "recommendedBookmaker": "Unibet",
    "confidence": 62,
    "selections": [
      {
        "id": "sel-6",
        "match": "Real Madrid vs FC Barcelona",
        "league": "La Liga",
        "market": "Ambele Marchează & Total",
        "selection": "GG & Peste 2.5 Goluri",
        "odds": 1.80,
        "confidence": 75,
        "specialistNote": "El Clasico produce ocazii masive pe ambele părți cu xG combinat > 4.2.",
        "bookmaker": "Superbet"
      },
      {
        "id": "sel-7",
        "match": "Rapid vs Dinamo",
        "league": "SuperLiga România",
        "market": "Pauză / Final",
        "selection": "X / 1 (Egal la pauză, Victorie Rapid la final)",
        "odds": 4.60,
        "confidence": 58,
        "specialistNote": "Dinamo începe compact dar cedează pe final în fața presiunii din Giulești.",
        "bookmaker": "Casa Pariurilor"
      },
      {
        "id": "sel-8",
        "match": "FCSB vs CFR Cluj",
        "league": "SuperLiga România",
        "market": "Scor Corect Multiplu",
        "selection": "Victorie FCSB cu 2-1 sau 2-0",
        "odds": 1.75,
        "confidence": 65,
        "specialistNote": "Cea mai probabilă matrice de scor conform simulărilor Monte Carlo.",
        "bookmaker": "Unibet"
      }
    ],
    "analysisSynthesis": "Sinteza biletului de cotă mare...",
    "cornersFocus": "Volum mare de faze fixe pe meciurile selectate.",
    "cardsFocus": "Meciuri intense cu potențial de ruptură de ritm.",
    "status": "PENDING"
  }
]`;
}
