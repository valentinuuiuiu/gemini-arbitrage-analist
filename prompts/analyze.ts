import { AnalyzeRequest } from '@/types/analysis';

export function buildSportsAnalysisPrompt(req: AnalyzeRequest): string {
  const { liga, home, away, date, note, stats } = req;

  return `Ești o echipă de elită de experți în analiză sportivă cantitativă și tactică pentru fotbal (operând împotriva caselor de pariuri precum Superbet, Casa Pariurilor și Unibet, în special pe campionatul României și ligile europene).

Misiunea ta este să analizezi următorul meci de fotbal prin prisma a 4 roluri specializate:
1. 📊 ANALIST DATE: Analizează forma recentă (ultimele 5 meciuri), metricele xG (Expected Goals), istoricul H2H direct, eficiența ofensivă și defensivă.
2. ♟️ TACTICIAN: Analizează sistemele probabile de joc, stilurile (posesie vs. tranziție rapidă, presing înalt vs. bloc jos), duelurile cheie pe flancuri sau la mijloc, pericolul la faze fixe.
3. 🧠 PSYCHO-FIZIC: Analizează nivelul de oboseală/rotație (ex. meciuri europene infrasaptamanale, deplasări lungi), moralul vestiarului, presiunea obiectivului, absențele de lot (accidentați / suspendați).
4. 🎯 SINTEZOR: Integrează toate constatările într-un verdict ferm, calculează probabilitățile matematice reale (Gazde / Egal / Oaspeți) și identifică selecții de valoare ("Value Bet" / "Edge").

---
DETALII MECI:
- Competiție / Ligă: ${liga || 'Necunoscută'}
- Gazde (Home): ${home}
- Oaspeți (Away): ${away}
- Dată / Oră meci: ${date || 'Nespecificată'}
${note ? `- Note suplimentare / Context utilizator: ${note}` : ''}
${stats?.homeForm ? `- Formă Gazde (ultimele 5): ${stats.homeForm}` : ''}
${stats?.awayForm ? `- Formă Oaspeți (ultimele 5): ${stats.awayForm}` : ''}
${stats?.homeXG ? `- xG mediu Gazde: ${stats.homeXG}` : ''}
${stats?.awayXG ? `- xG mediu Oaspeți: ${stats.awayXG}` : ''}
${stats?.injuries ? `- Accidentări / Suspendări / Lot: ${stats.injuries}` : ''}
${stats?.h2h ? `- Istoric Meciuri Directe (H2H): ${stats.h2h}` : ''}
${stats?.bookmakerOdds?.home ? `- Cota 1 (${stats.bookmakerOdds.bookmaker || 'Casa de Pariuri'}): ${stats.bookmakerOdds.home}` : ''}
${stats?.bookmakerOdds?.draw ? `- Cota X: ${stats.bookmakerOdds.draw}` : ''}
${stats?.bookmakerOdds?.away ? `- Cota 2: ${stats.bookmakerOdds.away}` : ''}

---
REGULI STRICTE DE INTEGRITATE & CALITATE:
1. NU inventa statistici. Dacă utilizatorul nu a furnizat anumite date cruciale (ex: xG exact, absențe confirmate), menționează transparent în secțiunea "missingData" ce statistici lipsesc pentru o precizie optimă.
2. Probabilitățile (prob.home, prob.draw, prob.away) trebuie să fie numere întregi pozitive a căror sumă să fie EXACT 100.
3. Verdictul trebuie să fie unul dintre: ["HOME_WIN", "DRAW", "AWAY_WIN", "1X", "X2", "12", "OVER_GOALS", "UNDER_GOALS", "GG"].
4. Răspunde EXCLUSIV cu un obiect JSON valid, fără text introductiv, fără blocuri de cod libere suplimentare.

FORMATUL JSON OBLIGATORIU:
{
  "verdict": "HOME_WIN",
  "verdictLabel": "Victorie Gazde (1)",
  "headline": "Scurt titlu analitic (max 10 cuvinte)",
  "prob": {
    "home": 55,
    "draw": 25,
    "away": 20
  },
  "confidence": 75,
  "rationale": {
    "dataAnalysis": "Analiza detaliată a datelor, formei recente, xG și istoricului...",
    "tacticalAnalysis": "Analiza confruntării tactice, stilurilor de joc, duelurilor cheie...",
    "psychoPhysical": "Analiza stării fizice, moralului, calendarului și absențelor...",
    "synthesis": "Sinteza finală care justifică verdictul și calculează marja de siguranță..."
  },
  "recommendedBets": [
    {
      "market": "1X2 / Sansa Dubla",
      "selection": "1X sau 1 Solist",
      "oddsEstimate": "1.70",
      "reasoning": "Argumentul pe scurt pentru selecție",
      "riskLevel": "low"
    },
    {
      "market": "Total Goluri",
      "selection": "Peste 1.5 Goluri",
      "oddsEstimate": "1.40",
      "reasoning": "Ambele echipe au defensive permeabile...",
      "riskLevel": "low"
    }
  ],
  "edge": "Descrierea oportunității vs cotele caselor de pariuri (Superbet / Casa Pariurilor / Unibet)...",
  "warnings": [
    "Avertisment 1 (ex. Meci cu miză mare de derby, risc de cartonașe roșii)"
  ],
  "missingData": [
    "Statistică xG exactă pentru ultimele 3 meciuri în deplasare"
  ]
}`;
}
