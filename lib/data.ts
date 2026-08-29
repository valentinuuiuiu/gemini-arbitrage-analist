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
    label: 'FCSB vs CFR Cluj',
    tag: 'SuperLiga • Derby Național',
    data: {
      liga: 'SuperLiga România',
      home: 'FCSB',
      away: 'CFR Cluj',
      date: getDynamicPresetDate(0, '20:30'),
      note: 'Meci decisiv pentru primul loc. FCSB joacă pe Arena Națională cu peste 30.000 fani.',
      stats: {
        homeForm: 'W-W-D-W-W',
        awayForm: 'D-W-W-L-D',
        homeXG: '1.92',
        awayXG: '1.35',
        injuries: 'FCSB: Olaru (refăcut complet), Târnovanu (titular). CFR: absență pe flancul stâng în apărare.',
        h2h: 'FCSB a câștigat 2 din ultimele 3 meciuri pe teren propriu contra CFR-ului (1-0, 2-1).',
        bookmakerOdds: {
          bookmaker: 'Superbet',
          home: '2.15',
          draw: '3.25',
          away: '3.50',
        },
      },
    },
  },
  {
    label: 'Rapid vs Dinamo',
    tag: 'SuperLiga • Derby de București',
    data: {
      liga: 'SuperLiga România',
      home: 'Rapid București',
      away: 'Dinamo București',
      date: getDynamicPresetDate(1, '21:00'),
      note: 'Derby cu mare încărcătură emoțională în Giulești. Atmosferă incendiară.',
      stats: {
        homeForm: 'W-D-W-L-W',
        awayForm: 'L-W-D-D-L',
        homeXG: '1.68',
        awayXG: '1.05',
        injuries: 'Rapid are tot lotul valid. Dinamo are mijlocașul central titular suspendat pentru cumul de galbene.',
        h2h: 'Ultimele 4 confruntări: 3 victorii Rapid, 1 egal.',
        bookmakerOdds: {
          bookmaker: 'Casa Pariurilor',
          home: '1.85',
          draw: '3.40',
          away: '4.40',
        },
      },
    },
  },
  {
    label: 'Arsenal vs Chelsea',
    tag: 'Premier League • London Derby',
    data: {
      liga: 'Premier League',
      home: 'Arsenal',
      away: 'Chelsea',
      date: getDynamicPresetDate(2, '19:30'),
      note: 'Arsenal în luptă pentru titlu, Chelsea vine după o serie oscilantă în deplasare.',
      stats: {
        homeForm: 'W-W-W-D-W',
        awayForm: 'W-L-D-W-L',
        homeXG: '2.15',
        awayXG: '1.42',
        injuries: 'Arsenal: Saka și Odegaard în formă maximă. Chelsea: fundașul central titular accidentat.',
        h2h: 'Arsenal neînvinsă în ultimele 4 meciuri pe Emirates contra lui Chelsea.',
        bookmakerOdds: {
          bookmaker: 'Unibet',
          home: '1.75',
          draw: '3.90',
          away: '4.60',
        },
      },
    },
  },
  {
    label: 'Real Madrid vs Barcelona',
    tag: 'La Liga • El Clásico',
    data: {
      liga: 'La Liga',
      home: 'Real Madrid',
      away: 'FC Barcelona',
      date: getDynamicPresetDate(3, '21:00'),
      note: 'Santiago Bernabéu. Duel direct pentru fotoliul de lider.',
      stats: {
        homeForm: 'W-W-W-W-D',
        awayForm: 'W-W-L-W-W',
        homeXG: '2.40',
        awayXG: '2.20',
        injuries: 'Mbappe și Vinicius titulari la Real. Lamine Yamal și Lewandowski la Barcelona.',
        h2h: 'Meciuri spectaculoase cu goluri multe: ultimele 5 meciuri au produs în medie 3.8 goluri.',
        bookmakerOdds: {
          bookmaker: 'Superbet',
          home: '2.20',
          draw: '3.80',
          away: '3.00',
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
