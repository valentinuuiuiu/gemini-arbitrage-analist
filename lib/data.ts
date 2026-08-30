import { AnalyzeRequest } from '@/types/analysis';

export interface LeagueOption {
  id: string;
  name: string;
  country: string;
  badge: string;
  popularTeams: string[];
}

export const POPULAR_LEAGUES: LeagueOption[] = [
  {
    id: 'superliga-ro',
    name: 'SuperLiga România',
    country: 'România 🇷🇴',
    badge: '🇷🇴',
    popularTeams: [
      'FCSB',
      'CFR Cluj',
      'Rapid București',
      'Universitatea Craiova',
      'Dinamo București',
      'Universitatea Cluj',
      'Farul Constanța',
      'Oțelul Galați',
      'Sepsi OSK',
      'Petrolul Ploiești',
      'Hermannstadt',
      'UTA Arad',
      'Poli Iași',
      'FC Botoșani',
      'Unirea Slobozia',
      'FC Buzău',
    ],
  },
  {
    id: 'ucl',
    name: 'UEFA Champions League',
    country: 'Europa 🇪🇺',
    badge: '🏆',
    popularTeams: [
      'Real Madrid',
      'Manchester City',
      'Bayern München',
      'Barcelona',
      'Arsenal',
      'Liverpool',
      'PSG',
      'Inter Milan',
      'Bayer Leverkusen',
      'Atletico Madrid',
      'Borussia Dortmund',
      'Juventus',
    ],
  },
  {
    id: 'premier-league',
    name: 'Premier League',
    country: 'Anglia 🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    badge: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    popularTeams: [
      'Arsenal',
      'Manchester City',
      'Liverpool',
      'Chelsea',
      'Tottenham Hotspur',
      'Manchester United',
      'Aston Villa',
      'Newcastle United',
      'Brighton',
      'West Ham',
    ],
  },
  {
    id: 'la-liga',
    name: 'La Liga',
    country: 'Spania 🇪🇸',
    badge: '🇪🇸',
    popularTeams: [
      'Real Madrid',
      'FC Barcelona',
      'Atletico Madrid',
      'Athletic Bilbao',
      'Real Sociedad',
      'Villarreal',
      'Real Betis',
      'Sevilla',
    ],
  },
  {
    id: 'serie-a',
    name: 'Serie A',
    country: 'Italia 🇮🇹',
    badge: '🇮🇹',
    popularTeams: [
      'Inter Milano',
      'Juventus Torino',
      'AC Milan',
      'Napoli',
      'Atalanta',
      'AS Roma',
      'Lazio Roma',
      'Fiorentina',
    ],
  },
  {
    id: 'bundesliga',
    name: 'Bundesliga',
    country: 'Germania 🇩🇪',
    badge: '🇩🇪',
    popularTeams: [
      'Bayern München',
      'Bayer Leverkusen',
      'Borussia Dortmund',
      'RB Leipzig',
      'Eintracht Frankfurt',
      'VfB Stuttgart',
    ],
  },
];

export interface PresetMatch {
  label: string;
  tag: string;
  data: AnalyzeRequest;
}

export function getDynamicPresetDate(daysAhead: number, timeStr = '20:30'): string {
  const d = new Date(Date.now() + daysAhead * 86400000);
  return `${d.toISOString().slice(0, 10)} ${timeStr}`;
}

export const PRESET_MATCHES: PresetMatch[] = [
  {
    label: 'U Craiova vs Oțelul Galați',
    tag: 'SuperLiga • Luptă Playoff',
    data: {
      liga: 'SuperLiga România',
      home: 'Universitatea Craiova',
      away: 'Oțelul Galați',
      date: getDynamicPresetDate(0, '18:30'),
      note: 'Meci de mare intensitate pe Ion Oblemenco. Craiova caută victoria pentru podium.',
      stats: {
        homeForm: 'W-D-W-W-L',
        awayForm: 'D-D-W-D-L',
        homeXG: '1.85',
        awayXG: '0.88',
        injuries: 'Craiova are tot tridentul ofensiv valid (Mitriță, Ivan). Oțelul are fundașul stânga suspendat.',
        h2h: 'Ultimele 3 dueluri: 2 victorii Craiova, 1 egal. Oțelul joacă un bloc defensiv jos.',
        bookmakerOdds: {
          bookmaker: 'Superbet',
          home: '1.72',
          draw: '3.45',
          away: '5.25',
        },
      },
    },
  },
  {
    label: 'U Cluj vs Farul Constanța',
    tag: 'SuperLiga • Duel Top 6',
    data: {
      liga: 'SuperLiga România',
      home: 'Universitatea Cluj',
      away: 'Farul Constanța',
      date: getDynamicPresetDate(0, '21:00'),
      note: 'Cluj Arena. U Cluj este redutabilă acasă, Farul este periculoasă pe tranziție.',
      stats: {
        homeForm: 'W-W-D-W-D',
        awayForm: 'W-L-D-W-L',
        homeXG: '1.75',
        awayXG: '1.30',
        injuries: 'U Cluj: Nistor și Chipciu dirijează jocul. Farul: Alibec și Rivaldinho apți de joc.',
        h2h: 'Meciuri echilibrate cu peste 2.5 goluri în 3 din ultimele 4 întâlniri.',
        bookmakerOdds: {
          bookmaker: 'Unibet',
          home: '2.15',
          draw: '3.25',
          away: '3.55',
        },
      },
    },
  },
  {
    label: 'Petrolul vs Sepsi OSK',
    tag: 'SuperLiga • Meci Tactic',
    data: {
      liga: 'SuperLiga România',
      home: 'Petrolul Ploiești',
      away: 'Sepsi OSK',
      date: getDynamicPresetDate(1, '17:30'),
      note: 'Stadionul Ilie Oană. Duel cu fragmentări repetate și presiune pe mijlocul terenului.',
      stats: {
        homeForm: 'D-W-D-L-W',
        awayForm: 'W-L-W-D-L',
        homeXG: '1.20',
        awayXG: '1.15',
        injuries: 'Petrolul: Grozav titular. Sepsi: absență la mijlocul terenului.',
        h2h: 'Ultimele 4 meciuri: 3 remize și o victorie la limită.',
        bookmakerOdds: {
          bookmaker: 'Casa Pariurilor',
          home: '2.50',
          draw: '3.05',
          away: '3.00',
        },
      },
    },
  },
  {
    label: 'FCSB vs Hermannstadt',
    tag: 'SuperLiga • Meci de Titlu',
    data: {
      liga: 'SuperLiga România',
      home: 'FCSB',
      away: 'Hermannstadt',
      date: getDynamicPresetDate(1, '20:30'),
      note: 'Arena Națională. FCSB forțează de pe benzi cu volum mare de cornere.',
      stats: {
        homeForm: 'W-W-W-D-W',
        awayForm: 'L-W-L-D-W',
        homeXG: '2.10',
        awayXG: '0.95',
        injuries: 'FCSB: Olaru și Târnovanu titulari. Hermannstadt: absență în linia mediană.',
        h2h: 'FCSB a marcat minim 2 goluri în 4 din ultimele 5 directe.',
        bookmakerOdds: {
          bookmaker: 'Superbet',
          home: '1.55',
          draw: '4.10',
          away: '6.50',
        },
      },
    },
  },
  {
    label: 'UTA Arad vs Poli Iași',
    tag: 'SuperLiga • Puncte Vitale',
    data: {
      liga: 'SuperLiga România',
      home: 'UTA Arad',
      away: 'Poli Iași',
      date: getDynamicPresetDate(2, '15:00'),
      note: 'Stadionul Francisc von Neuman. Atmosferă fierbinte la Arad.',
      stats: {
        homeForm: 'W-D-L-W-D',
        awayForm: 'L-L-W-D-L',
        homeXG: '1.45',
        awayXG: '0.90',
        injuries: 'UTA Arad: lot complet valid. Poli Iași: fundaș central suspendat.',
        h2h: 'UTA neînvinsă acasă în ultimele 3 dueluri directe.',
        bookmakerOdds: {
          bookmaker: 'Casa Pariurilor',
          home: '2.05',
          draw: '3.20',
          away: '3.80',
        },
      },
    },
  },
  {
    label: 'Rapid vs CFR Cluj',
    tag: 'SuperLiga • Derby Național',
    data: {
      liga: 'SuperLiga România',
      home: 'Rapid București',
      away: 'CFR Cluj',
      date: getDynamicPresetDate(2, '21:00'),
      note: 'Giulești. Derby de foc cu luptă directă pentru locurile fruntașe.',
      stats: {
        homeForm: 'W-D-W-L-W',
        awayForm: 'D-W-W-L-D',
        homeXG: '1.70',
        awayXG: '1.50',
        injuries: 'Rapid: ofensivă completă. CFR: Deac și Bîrligea apți.',
        h2h: 'Meciuri cu multe cartonașe: medie de 6.2 galbene per partidă.',
        bookmakerOdds: {
          bookmaker: 'Superbet',
          home: '2.40',
          draw: '3.30',
          away: '2.95',
        },
      },
    },
  },
  {
    label: 'Arsenal vs Aston Villa',
    tag: 'Premier League • Duel Top 4',
    data: {
      liga: 'Premier League',
      home: 'Arsenal',
      away: 'Aston Villa',
      date: getDynamicPresetDate(0, '19:30'),
      note: 'Emirates Stadium. Meci esențial pentru lupta la titlu în Anglia.',
      stats: {
        homeForm: 'W-W-W-W-D',
        awayForm: 'W-L-W-D-W',
        homeXG: '2.30',
        awayXG: '1.25',
        injuries: 'Arsenal: Saka și Odegaard în formă maximă. Villa: Watkins titular.',
        h2h: 'Arsenal generează o medie de 7.5 cornere acasă.',
        bookmakerOdds: {
          bookmaker: 'Superbet',
          home: '1.48',
          draw: '4.60',
          away: '6.50',
        },
      },
    },
  },
  {
    label: 'Inter Milano vs Juventus',
    tag: 'Serie A • Derby d\'Italia',
    data: {
      liga: 'Serie A',
      home: 'Inter Milano',
      away: 'Juventus Torino',
      date: getDynamicPresetDate(1, '21:45'),
      note: 'San Siro. Cel mai așteptat meci din fotbalul italian.',
      stats: {
        homeForm: 'W-W-W-D-W',
        awayForm: 'W-D-W-W-D',
        homeXG: '1.95',
        awayXG: '1.20',
        injuries: 'Inter: Lautaro și Thuram titulari. Juventus: Vlahovic în atac.',
        h2h: 'Ultimele 5 directe: 4 meciuri cu sub 2.5 goluri.',
        bookmakerOdds: {
          bookmaker: 'Unibet',
          home: '1.92',
          draw: '3.40',
          away: '4.10',
        },
      },
    },
  },
];

export function formatAnalysisToMarkdown(req: AnalyzeRequest, res: import('@/types/analysis').AnalysisVerdict): string {
  return `### ⚽ ANALIZĂ SPORTIVĂ AI: ${req.home} vs ${req.away}
**Ligă:** ${req.liga} | **Dată:** ${req.date || 'N/A'}
**Verdict Recomandat:** **${res.verdictLabel}** (${res.verdict})
**Încredere:** ${res.confidence}% | **Probabilități:** Gazde ${res.prob.home}% | Egal ${res.prob.draw}% | Oaspeți ${res.prob.away}%
**Headline:** "${res.headline}"

---
#### 📊 1. Analist Date (Formă & xG & H2H)
${res.rationale.dataAnalysis}

#### ♟️ 2. Tactician (Stil de Joc & Dinamica Meciului)
${res.rationale.tacticalAnalysis}

#### 🧠 3. Psycho-Fizic & Moral
${res.rationale.psychoPhysical}

#### 🎯 4. Sinteză & Concluzie
${res.rationale.synthesis}

---
#### 💎 Pariuri Recomandate:
${res.recommendedBets.map(b => `- **${b.market}** ➔ **${b.selection}** (Cotă est. ~${b.oddsEstimate || '-'}) [Risc: ${b.riskLevel.toUpperCase()}]\n  _${b.reasoning}_`).join('\n')}

**Value Edge:** ${res.edge}
${res.warnings.length > 0 ? `\n⚠️ **Avertismente:**\n${res.warnings.map(w => `- ${w}`).join('\n')}` : ''}
${res.missingData.length > 0 ? `\nℹ️ **Date lipsă:**\n${res.missingData.map(m => `- ${m}`).join('\n')}` : ''}

_Generat prin ${res.modelUsed} la ${new Date(res.generatedAt).toLocaleString('ro-RO')}_
`;
}
