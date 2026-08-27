import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import {
  AnalysisVerdict,
  AnalyzeRequest,
  SavedAnalysis,
  KnowledgeDoc,
  DailyTicket,
  LongJob,
  JobLog,
  PredictionOutcome,
  AccuracyStats,
  OutcomeStatus,
} from '@/types/analysis';
import { generateCacheKey, generateMatchCacheKey, MatchKeyCriteria } from '@/lib/cache-key';

export { generateCacheKey, generateMatchCacheKey };
export type { MatchKeyCriteria };

let dbInstance: DatabaseSync | null = null;

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE_PATH = path.join(DATA_DIR, 'sports_ai.sqlite');

/**
 * Initializes or returns the existing SQLite database instance
 */
export function getDb(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_FILE_PATH);

  // Enable WAL mode for high concurrency & speed
  try {
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA synchronous = NORMAL;');
  } catch {
    // ignore
  }

  // Schema initialization
  db.exec(`
    CREATE TABLE IF NOT EXISTS match_cache (
      cache_key TEXT PRIMARY KEY,
      liga TEXT NOT NULL,
      home TEXT NOT NULL,
      away TEXT NOT NULL,
      match_date TEXT NOT NULL,
      request_json TEXT NOT NULL,
      verdict_json TEXT NOT NULL,
      source TEXT NOT NULL,
      hit_count INTEGER DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      settings_json TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS saved_analyses (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      cache_key TEXT,
      liga TEXT NOT NULL,
      home TEXT NOT NULL,
      away TEXT NOT NULL,
      match_date TEXT NOT NULL,
      request_json TEXT NOT NULL,
      verdict_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS knowledge_docs (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      tags_json TEXT NOT NULL,
      content TEXT NOT NULL,
      is_active INTEGER DEFAULT 1,
      source_note TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_tickets (
      id TEXT PRIMARY KEY,
      ticket_date TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT,
      total_odds REAL NOT NULL,
      recommended_bookmaker TEXT NOT NULL,
      confidence INTEGER NOT NULL,
      selections_json TEXT NOT NULL,
      analysis_synthesis TEXT NOT NULL,
      corners_focus TEXT,
      cards_focus TEXT,
      status TEXT DEFAULT 'PENDING',
      generated_by_model TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS long_jobs (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      status TEXT NOT NULL,
      progress INTEGER DEFAULT 0,
      current_step TEXT NOT NULL,
      target_league TEXT,
      target_date TEXT,
      logs_json TEXT NOT NULL,
      result_summary TEXT,
      output_json TEXT,
      error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS prediction_outcomes (
      id TEXT PRIMARY KEY,
      match_id TEXT NOT NULL,
      match_title TEXT NOT NULL,
      league TEXT NOT NULL,
      market TEXT NOT NULL,
      prediction TEXT NOT NULL,
      odds REAL NOT NULL,
      confidence INTEGER NOT NULL,
      bookmaker TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      actual_result TEXT,
      match_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_saved_user ON saved_analyses(user_id);
    CREATE INDEX IF NOT EXISTS idx_cache_key ON match_cache(cache_key);
    CREATE INDEX IF NOT EXISTS idx_ticket_date ON daily_tickets(ticket_date);
    CREATE INDEX IF NOT EXISTS idx_job_status ON long_jobs(status);
    CREATE INDEX IF NOT EXISTS idx_prediction_status ON prediction_outcomes(status);
    CREATE INDEX IF NOT EXISTS idx_prediction_date ON prediction_outcomes(match_date);
  `);

  // Seed default knowledge base docs if table is empty
  seedDefaultKnowledgeDocs(db);

  // Seed default historical prediction outcomes if table is empty
  seedDefaultPredictionOutcomes(db);

  dbInstance = db;
  return db;
}

/* ==========================================================================
   CACHE OPERATIONS (SQLite)
   ========================================================================== */

export interface CachedMatchResult {
  cacheKey: string;
  verdict: AnalysisVerdict;
  source: string;
  hitCount: number;
  createdAt: string;
  updatedAt: string;
}

export async function getMatchFromCache(cacheKey: string): Promise<CachedMatchResult | null> {
  const db = getDb();
  const stmt = db.prepare('SELECT verdict_json, source, hit_count, created_at, updated_at FROM match_cache WHERE cache_key = ?');
  const row = stmt.get(cacheKey) as {
    verdict_json: string;
    source: string;
    hit_count: number;
    created_at: string;
    updated_at: string;
  } | undefined;

  if (!row) {
    return null;
  }

  const newCount = (row.hit_count || 1) + 1;
  const now = new Date().toISOString();

  const updateStmt = db.prepare('UPDATE match_cache SET hit_count = ?, updated_at = ? WHERE cache_key = ?');
  updateStmt.run(newCount, now, cacheKey);

  try {
    const verdict = JSON.parse(row.verdict_json) as AnalysisVerdict;
    return {
      cacheKey,
      verdict,
      source: row.source || 'SQLite Cache',
      hitCount: newCount,
      createdAt: row.created_at,
      updatedAt: now,
    };
  } catch {
    return null;
  }
}

export async function saveMatchToCache(
  cacheKey: string,
  req: AnalyzeRequest,
  verdict: AnalysisVerdict,
  source: string
): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT OR REPLACE INTO match_cache 
    (cache_key, liga, home, away, match_date, request_json, verdict_json, source, hit_count, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);

  stmt.run(
    cacheKey,
    req.liga || '',
    req.home || '',
    req.away || '',
    req.date || '',
    JSON.stringify(req),
    JSON.stringify(verdict),
    source,
    now,
    now
  );
}

/* ==========================================================================
   USER AUTH & PROFILE OPERATIONS
   ========================================================================== */

export interface DbUser {
  id: string;
  email: string;
  name: string;
  password_hash?: string;
  settings?: {
    routerUrl?: string;
    model?: string;
    apiKey?: string;
    defaultLeague?: string;
    favoriteBookmaker?: string;
  };
  created_at: string;
  updated_at: string;
}

export async function createUser(
  email: string,
  name: string,
  passwordPlain: string
): Promise<Omit<DbUser, 'password_hash'>> {
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();

  // Check uniqueness
  const checkStmt = db.prepare('SELECT id FROM users WHERE email = ?');
  const existing = checkStmt.get(normalizedEmail);

  if (existing) {
    throw new Error('Un cont cu această adresă de email există deja.');
  }

  const id = crypto.randomUUID();
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(passwordPlain, salt);
  const now = new Date().toISOString();
  const defaultSettings = {
    routerUrl: 'http://localhost:20128',
    model: 'gh/gpt-4o-mini',
    favoriteBookmaker: 'Superbet',
  };

  const insertStmt = db.prepare(`
    INSERT INTO users (id, email, name, password_hash, settings_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertStmt.run(
    id,
    normalizedEmail,
    name.trim(),
    passwordHash,
    JSON.stringify(defaultSettings),
    now,
    now
  );

  return {
    id,
    email: normalizedEmail,
    name: name.trim(),
    settings: defaultSettings,
    created_at: now,
    updated_at: now,
  };
}

export async function findUserByEmail(email: string): Promise<DbUser | null> {
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();

  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  const row = stmt.get(normalizedEmail) as {
    id: string;
    email: string;
    name: string;
    password_hash: string;
    settings_json: string;
    created_at: string;
    updated_at: string;
  } | undefined;

  if (!row) {
    return null;
  }

  let settings = {};
  try {
    settings = JSON.parse(row.settings_json || '{}');
  } catch {
    // ignore
  }

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    password_hash: row.password_hash,
    settings,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function findUserById(id: string): Promise<Omit<DbUser, 'password_hash'> | null> {
  const db = getDb();
  const stmt = db.prepare('SELECT id, email, name, settings_json, created_at, updated_at FROM users WHERE id = ?');
  const row = stmt.get(id) as {
    id: string;
    email: string;
    name: string;
    settings_json: string;
    created_at: string;
    updated_at: string;
  } | undefined;

  if (!row) {
    return null;
  }

  let settings = {};
  try {
    settings = JSON.parse(row.settings_json || '{}');
  } catch {
    // ignore
  }

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    settings,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function updateUserSettings(
  userId: string,
  newSettings: Record<string, any>
): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();

  const user = await findUserById(userId);
  if (!user) throw new Error('Utilizatorul nu a fost găsit.');

  const merged = { ...user.settings, ...newSettings };

  const stmt = db.prepare('UPDATE users SET settings_json = ?, updated_at = ? WHERE id = ?');
  stmt.run(JSON.stringify(merged), now, userId);
}

/* ==========================================================================
   USER SAVED ANALYSES (SQLite Sync)
   ========================================================================== */

export async function getUserSavedAnalyses(userId: string): Promise<SavedAnalysis[]> {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM saved_analyses WHERE user_id = ? ORDER BY created_at DESC');
  const rows = stmt.all(userId) as Array<{
    id: string;
    request_json: string;
    verdict_json: string;
    created_at: string;
  }>;

  const results: SavedAnalysis[] = [];
  for (const row of rows) {
    try {
      results.push({
        id: row.id,
        request: JSON.parse(row.request_json),
        result: JSON.parse(row.verdict_json),
        savedAt: row.created_at,
      });
    } catch {
      // ignore corrupted row
    }
  }

  return results;
}

export async function saveUserAnalysis(
  userId: string,
  req: AnalyzeRequest,
  verdict: AnalysisVerdict
): Promise<SavedAnalysis> {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const cacheKey = generateCacheKey(req.liga, req.home, req.away, req.date);

  const stmt = db.prepare(`
    INSERT INTO saved_analyses (id, user_id, cache_key, liga, home, away, match_date, request_json, verdict_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    userId,
    cacheKey,
    req.liga || '',
    req.home || '',
    req.away || '',
    req.date || '',
    JSON.stringify(req),
    JSON.stringify(verdict),
    now
  );

  return {
    id,
    request: req,
    result: verdict,
    savedAt: now,
  };
}

export async function deleteUserAnalysis(userId: string, analysisId: string): Promise<boolean> {
  const db = getDb();
  const stmt = db.prepare('DELETE FROM saved_analyses WHERE id = ? AND user_id = ?');
  stmt.run(analysisId, userId);
  return true;
}

/* ==========================================================================
   NOTEBOOK-LLM KNOWLEDGE VAULT (SQLite Operations)
   ========================================================================== */

function seedDefaultKnowledgeDocs(db: DatabaseSync): void {
  try {
    const checkStmt = db.prepare('SELECT COUNT(*) as cnt FROM knowledge_docs');
    const res = checkStmt.get() as { cnt: number } | undefined;
    if (res && res.cnt > 0) return;

    const now = new Date().toISOString();
    const defaults = [
      {
        id: 'kb-corners-ro-spec',
        title: 'Tratatul de Cornere: Linii de 3.5 / 4.5 & Volum pe Benzi (SuperLiga & Europa)',
        category: 'corners',
        tags: JSON.stringify(['cornere', 'flancuri', 'superbet', 'casa-pariurilor', 'linii-asiatice', 'statistici']),
        source_note: 'NotebookLM Material Specialitate • Modul de Analiză Cantitativă',
        content: `### TEORIA SPECIALIZATĂ A CORNERELOR (CORNERE ECHIPĂ & TOTAL MECI)
1. CRITERII DE AUR PENTRU "PESTE 3.5 CORNERE ECHIPĂ":
- Echipe cu extreme agresive care încearcă dueluri 1v1 la linia de fund și trimit centrări joase sau forțează respingeri în corner.
- Raport ridicat de "Blocked Shots" (șuturi blocate din afara careului deviate în afara liniei de poartă).
- În SuperLiga României: FCSB (medie 5.9 cornere acasă), Rapid (medie 5.4 cornere în Giulești), Universitatea Craiova (medie 6.1 cornere pe Oblemenco).
- Factor de scenariu: Când o favorită primește gol devreme (min 1-30) sau este egalată, volumul de cornere crește cu +45% pe fondul presiunii constante în jumătatea adversă.

2. LINII DE CORNERE RECOMANDATE:
- "Peste 3.5 Cornere Echipa Gazdă" (Cota ~1.55 - 1.85) când gazdele au posesie peste 54%.
- "Peste 8.5 Cornere Meci" în meciurile cu echipe de tranziție rapidă pe contraatac și blocuri joase adverse.
- "Primul la 5 Cornere (Race to 5)" la cote atractive pe Superbet și Casa Pariurilor când există diferență clară de inițiativă.`,
      },
      {
        id: 'kb-cards-referees-ro',
        title: 'Ghidul Cartonașelor & Arbitrajului: "Primul Cartonaș" & Profilul Arbitrilor',
        category: 'cards',
        tags: JSON.stringify(['cartonase', 'primul-cartonas', 'arbitri-romani', 'kovacs', 'derby', 'faulturi-tactice']),
        source_note: 'NotebookLM Material Specialitate • Disciplină & Dinamică Arbitraj',
        content: `### ANALIZA SPECIALIZATĂ A CARTONAȘELOR & ARBITRAJULUI
1. SELECȚIA "PRIMUL CARTONAȘ GALBEN" (TIMING & ZONE):
- Căutăm mijlocași defensivi (închizători) cu mobilitate scăzută sau agresivitate ridicată puși în fața unor decari/wingeri rapizi.
- În derby-urile de mare tensiune (FCSB - Rapid, Dinamo - FCSB, CFR - U Cluj), primul avertisment apare frecvent între minutele 14 și 32, ca avertisment de autoritate al arbitrului.
- Arbitrii din România (Istvan Kovacs, Horațiu Feșnic, Marcel Bîrsan) au toleranță zero la proteste vehemente sau oprirea atacurilor promițătoare.

2. STATISTICI ARBITRI SUPERLIGA:
- Istvan Kovacs: Medie 5.1 galbene/meci, 0.28 roșii/meci, fluieră scurt la faulturi din spate.
- Marcel Bîrsan: Medie 5.6 galbene/meci, acordă cartonașe timpurii pentru a calma spiritele.
- Horațiu Feșnic: Medie 4.8 galbene/meci, lasă jocul liber în primele 20 de minute, dar sancționează dur recidivele.

3. STRATEGIE VALUE PENTRU BILETE:
- "Peste 4.5 Cartonașe Galbene" în derby-uri cu miză de calificare sau podium.
- Pariuri de tip "Primul Cartonaș - Echipa Oaspete" când oaspeții se apără jos și comit faulturi de rupere pe flancuri.`,
      },
      {
        id: 'kb-odds-anti-bookmaker',
        title: 'Strategie Anti-Bookmaker: Discrepanțe Superbet, Casa Pariurilor & Unibet',
        category: 'bookmakers',
        tags: JSON.stringify(['cote', 'superbet', 'casa-pariurilor', 'unibet', 'value-bet', 'marja-profit']),
        source_note: 'NotebookLM Manual de Tranzacționare Cote & Arbitraj Valoric',
        content: `### EXPLOATAREA PIEȚELOR SPECIALE VS CASELE DE PARIURI DIN ROMÂNIA
1. COMPARAȚIE CASE DE PARIURI PE PIAȚA DIN ROMÂNIA:
- Superbet: Are cel mai mare volum și piețe speciale (SuperPariuri, Cornere speciale, Cartonașe jucător), dar ajustează rapid cotele pe 1X2. Cotele de cornere pe echipe favorite sunt des ofertante înainte de confirmarea primului 11.
- Casa Pariurilor: Cotele pe "Total Goluri Asiatice" și "Pauză sau Final" oferă adesea o marjă cu 0.05-0.12 mai mare decât media pieței pe outsideri competitivi.
- Unibet: Oferă cele mai bune linii europene pe cartonașe totale și piețe de posesie/faulturi în competițiile continentale (UCL, Premier League, La Liga).

2. REGULA CELOR 3 BILETE ZILNICE:
- Biletul 1 (Cota 2 Sigură): 2-3 evenimente cu probabilitate >75% (ex: 1X, DNB, Total Goluri 1.5+, Cornere 3.5+).
- Biletul 2 (Specialiști Cornere & Cartonașe): 2-3 evenimente bazate pe materialele de specialitate (Peste cornere echipă dominantă, Peste cartonașe în meci cu tensiune).
- Biletul 3 (Cota Mare Bombă): 3-5 selecții cu Value Expected pozitiv (GG & Peste 2.5, Pauză/Final, Diferență de goluri).`,
      },
      {
        id: 'kb-five-games-form',
        title: 'Metodologia Formei Ultimelor 5 Meciuri: xG, Rezistență Defensivă & Regresie',
        category: 'tactics',
        tags: JSON.stringify(['forma-5-meciuri', 'xg', 'xga', 'regresie', 'statistici-avansate']),
        source_note: 'NotebookLM Modul Formă & Performanță Reală',
        content: `### ANALIZA CELOR ULTIME 5 MECIURI (FORMĂ VS FAPT REAL)
- Rezultatele brute (W/D/L) pot induce în eroare: o echipă poate avea 3 victorii din 3 șuturi pe poartă la faze fixe norocoase, dar un xG/xGA negativ.
- Agenții noștri filtrează performanța calculând raportul xG Generat vs xG Concedat în ultimele 5 meciuri.
- O echipă cu xG > 1.8 constant va produce fie goluri, fie un volum masiv de cornere (6+) și ocazii chiar și în fața defensivei aglomerate.`,
      }
    ];

    const insertStmt = db.prepare(`
      INSERT OR REPLACE INTO knowledge_docs (id, title, category, tags_json, content, is_active, source_note, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)
    `);

    for (const doc of defaults) {
      insertStmt.run(doc.id, doc.title, doc.category, doc.tags, doc.content, doc.source_note, now, now);
    }
  } catch (err) {
    console.error('Error seeding default knowledge docs:', err);
  }
}

export async function getKnowledgeDocs(): Promise<KnowledgeDoc[]> {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM knowledge_docs ORDER BY created_at ASC');
  const rows = stmt.all() as Array<{
    id: string;
    title: string;
    category: string;
    tags_json: string;
    content: string;
    is_active: number;
    source_note?: string;
    created_at: string;
    updated_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category as KnowledgeDoc['category'],
    tags: JSON.parse(r.tags_json || '[]'),
    content: r.content,
    isActive: Boolean(r.is_active),
    sourceNote: r.source_note,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function saveKnowledgeDoc(doc: Partial<KnowledgeDoc>): Promise<KnowledgeDoc> {
  const db = getDb();
  const id = doc.id || `kb-custom-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT OR REPLACE INTO knowledge_docs (id, title, category, tags_json, content, is_active, source_note, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    doc.title || 'Document Specialitate fără titlu',
    doc.category || 'general',
    JSON.stringify(doc.tags || []),
    doc.content || '',
    doc.isActive === false ? 0 : 1,
    doc.sourceNote || 'Adăugat de utilizator',
    doc.createdAt || now,
    now
  );

  return {
    id,
    title: doc.title || 'Document Specialitate',
    category: (doc.category as KnowledgeDoc['category']) || 'general',
    tags: doc.tags || [],
    content: doc.content || '',
    isActive: doc.isActive !== false,
    sourceNote: doc.sourceNote,
    createdAt: doc.createdAt || now,
    updatedAt: now,
  };
}

export async function toggleKnowledgeDoc(id: string, isActive: boolean): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare('UPDATE knowledge_docs SET is_active = ?, updated_at = ? WHERE id = ?');
  stmt.run(isActive ? 1 : 0, now, id);
}

export async function deleteKnowledgeDoc(id: string): Promise<boolean> {
  const db = getDb();
  const stmt = db.prepare('DELETE FROM knowledge_docs WHERE id = ?');
  stmt.run(id);
  return true;
}

export async function getActiveKnowledgePromptContext(): Promise<string> {
  const docs = await getKnowledgeDocs();
  const activeDocs = docs.filter((d) => d.isActive);
  if (activeDocs.length === 0) return '';

  return activeDocs
    .map(
      (d) => `### MATERIAL DE SPECIALITATE: ${d.title} (Categorie: ${d.category.toUpperCase()})
${d.content}`
    )
    .join('\n\n---\n\n');
}

/* ==========================================================================
   DAILY TICKETS (3 BILETE PE ZI)
   ========================================================================== */

export async function getDailyTickets(targetDate?: string): Promise<DailyTicket[]> {
  const db = getDb();
  const dateStr = targetDate || new Date().toISOString().slice(0, 10);

  const stmt = db.prepare('SELECT * FROM daily_tickets WHERE ticket_date = ? ORDER BY total_odds ASC');
  const rows = stmt.all(dateStr) as Array<{
    id: string;
    ticket_date: string;
    type: string;
    title: string;
    subtitle: string;
    total_odds: number;
    recommended_bookmaker: string;
    confidence: number;
    selections_json: string;
    analysis_synthesis: string;
    corners_focus?: string;
    cards_focus?: string;
    status: string;
    generated_by_model?: string;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    ticketDate: r.ticket_date,
    type: r.type as DailyTicket['type'],
    title: r.title,
    subtitle: r.subtitle,
    totalOdds: Number(r.total_odds),
    recommendedBookmaker: r.recommended_bookmaker,
    confidence: Number(r.confidence),
    selections: JSON.parse(r.selections_json || '[]'),
    analysisSynthesis: r.analysis_synthesis,
    cornersFocus: r.corners_focus,
    cardsFocus: r.cards_focus,
    status: (r.status as DailyTicket['status']) || 'PENDING',
    generatedByModel: r.generated_by_model,
    createdAt: r.created_at,
  }));
}

export async function saveDailyTickets(tickets: DailyTicket[]): Promise<void> {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO daily_tickets
    (id, ticket_date, type, title, subtitle, total_odds, recommended_bookmaker, confidence, selections_json, analysis_synthesis, corners_focus, cards_focus, status, generated_by_model, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const t of tickets) {
    stmt.run(
      t.id,
      t.ticketDate,
      t.type,
      t.title,
      t.subtitle || '',
      t.totalOdds,
      t.recommendedBookmaker,
      t.confidence,
      JSON.stringify(t.selections),
      t.analysisSynthesis,
      t.cornersFocus || '',
      t.cardsFocus || '',
      t.status || 'PENDING',
      t.generatedByModel || '',
      t.createdAt || new Date().toISOString()
    );
  }
}

/* ==========================================================================
   LONG RUN JOBS (SQLite Background Runner)
   ========================================================================== */

export async function createLongJob(jobData: {
  type: LongJob['type'];
  title: string;
  targetLeague?: string;
  targetDate?: string;
  initialStep?: string;
}): Promise<LongJob> {
  const db = getDb();
  const id = `job_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`;
  const now = new Date().toISOString();

  const initialLog: JobLog = {
    timestamp: now,
    agent: 'Swarm Orchestrator',
    message: `Job inițializat: ${jobData.title}`,
    level: 'info',
  };

  const stmt = db.prepare(`
    INSERT INTO long_jobs (id, type, title, status, progress, current_step, target_league, target_date, logs_json, created_at, updated_at)
    VALUES (?, ?, ?, 'pending', 0, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    jobData.type,
    jobData.title,
    jobData.initialStep || 'În așteptare...',
    jobData.targetLeague || 'Toate Ligile',
    jobData.targetDate || now.slice(0, 10),
    JSON.stringify([initialLog]),
    now,
    now
  );

  return {
    id,
    type: jobData.type,
    title: jobData.title,
    status: 'pending',
    progress: 0,
    currentStep: jobData.initialStep || 'În așteptare...',
    targetLeague: jobData.targetLeague,
    targetDate: jobData.targetDate,
    logs: [initialLog],
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateLongJob(
  id: string,
  update: {
    status?: LongJob['status'];
    progress?: number;
    currentStep?: string;
    resultSummary?: string;
    outputData?: LongJob['outputData'];
    error?: string;
    completedAt?: string;
  }
): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();

  const existing = await getLongJobById(id);
  if (!existing) return;

  const status = update.status ?? existing.status;
  const progress = update.progress ?? existing.progress;
  const currentStep = update.currentStep ?? existing.currentStep;
  const resultSummary = update.resultSummary ?? existing.resultSummary;
  const outputJson = update.outputData ? JSON.stringify(update.outputData) : (existing.outputData ? JSON.stringify(existing.outputData) : null);
  const error = update.error ?? existing.error;
  const completedAt = update.completedAt ?? existing.completedAt;

  const stmt = db.prepare(`
    UPDATE long_jobs
    SET status = ?, progress = ?, current_step = ?, result_summary = ?, output_json = ?, error = ?, completed_at = ?, updated_at = ?
    WHERE id = ?
  `);

  stmt.run(status, progress, currentStep, resultSummary || null, outputJson, error || null, completedAt || null, now, id);
}

export async function addJobLog(id: string, log: JobLog): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();
  const job = await getLongJobById(id);
  if (!job) return;

  const updatedLogs = [...job.logs, log];
  const stmt = db.prepare('UPDATE long_jobs SET logs_json = ?, updated_at = ? WHERE id = ?');
  stmt.run(JSON.stringify(updatedLogs), now, id);
}

export async function getLongJobById(id: string): Promise<LongJob | null> {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM long_jobs WHERE id = ?');
  const row = stmt.get(id) as {
    id: string;
    type: string;
    title: string;
    status: string;
    progress: number;
    current_step: string;
    target_league?: string;
    target_date?: string;
    logs_json: string;
    result_summary?: string;
    output_json?: string;
    error?: string;
    created_at: string;
    updated_at: string;
    completed_at?: string;
  } | undefined;

  if (!row) return null;

  return {
    id: row.id,
    type: row.type as LongJob['type'],
    title: row.title,
    status: row.status as LongJob['status'],
    progress: Number(row.progress),
    currentStep: row.current_step,
    targetLeague: row.target_league,
    targetDate: row.target_date,
    logs: JSON.parse(row.logs_json || '[]'),
    resultSummary: row.result_summary,
    outputData: row.output_json ? JSON.parse(row.output_json) : undefined,
    error: row.error,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at,
  };
}

export async function getRecentLongJobs(limit = 10): Promise<LongJob[]> {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM long_jobs ORDER BY created_at DESC LIMIT ?');
  const rows = stmt.all(limit) as Array<{
    id: string;
    type: string;
    title: string;
    status: string;
    progress: number;
    current_step: string;
    target_league?: string;
    target_date?: string;
    logs_json: string;
    result_summary?: string;
    output_json?: string;
    error?: string;
    created_at: string;
    updated_at: string;
    completed_at?: string;
  }>;

  return rows.map((row) => ({
    id: row.id,
    type: row.type as LongJob['type'],
    title: row.title,
    status: row.status as LongJob['status'],
    progress: Number(row.progress),
    currentStep: row.current_step,
    targetLeague: row.target_league,
    targetDate: row.target_date,
    logs: JSON.parse(row.logs_json || '[]'),
    resultSummary: row.result_summary,
    outputData: row.output_json ? JSON.parse(row.output_json) : undefined,
    error: row.error,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at,
  }));
}

/* ==========================================================================
   PREDICTION OUTCOMES & RECHARTS ACCURACY ANALYTICS (SQLite)
   ========================================================================== */

function seedDefaultPredictionOutcomes(db: DatabaseSync): void {
  try {
    const checkStmt = db.prepare('SELECT COUNT(*) as cnt FROM prediction_outcomes');
    const res = checkStmt.get() as { cnt: number } | undefined;
    if (res && res.cnt > 0) return;

    const now = new Date().toISOString();
    const defaults = [
      {
        id: 'pred-1',
        match_id: 'm-fcsb-cfr',
        match_title: 'FCSB vs CFR Cluj',
        league: 'SuperLiga România',
        market: 'Cornere Echipă',
        prediction: 'Peste 3.5 Cornere FCSB',
        odds: 1.68,
        confidence: 86,
        bookmaker: 'Superbet',
        status: 'WIN',
        actual_result: 'FCSB a avut 7 cornere (Scor final 2-1)',
        match_date: '2026-08-20',
      },
      {
        id: 'pred-2',
        match_id: 'm-rapid-dinamo',
        match_title: 'Rapid București vs Dinamo București',
        league: 'SuperLiga România',
        market: 'Cartonașe & Arbitru',
        prediction: 'Peste 4.5 Cartonașe Galbene (Arbitru Kovacs)',
        odds: 1.82,
        confidence: 84,
        bookmaker: 'Casa Pariurilor',
        status: 'WIN',
        actual_result: '6 cartonașe galbene acordate de Istvan Kovacs',
        match_date: '2026-08-21',
      },
      {
        id: 'pred-3',
        match_id: 'm-craiova-farul',
        match_title: 'Universitatea Craiova vs Farul Constanța',
        league: 'SuperLiga România',
        market: '1X2 & Șansă Dublă',
        prediction: '1X & Peste 1.5 Goluri',
        odds: 1.58,
        confidence: 80,
        bookmaker: 'Superbet',
        status: 'WIN',
        actual_result: 'Scor 2-0 Craiova (Verificat)',
        match_date: '2026-08-22',
      },
      {
        id: 'pred-4',
        match_id: 'm-mancity-arsenal',
        match_title: 'Manchester City vs Arsenal',
        league: 'Premier League',
        market: 'Total Goluri',
        prediction: 'Peste 2.5 Goluri',
        odds: 1.95,
        confidence: 76,
        bookmaker: 'Unibet',
        status: 'WIN',
        actual_result: 'Scor final 2-2 (4 goluri)',
        match_date: '2026-08-23',
      },
      {
        id: 'pred-5',
        match_id: 'm-real-barca',
        match_title: 'Real Madrid vs Barcelona',
        league: 'La Liga',
        market: 'Ambele Echipe Marchează',
        prediction: 'GG & Peste 2.5 Goluri',
        odds: 1.72,
        confidence: 82,
        bookmaker: 'Superbet',
        status: 'WIN',
        actual_result: 'Scor final 3-2 (GG verde)',
        match_date: '2026-08-23',
      },
      {
        id: 'pred-6',
        match_id: 'm-inter-milan',
        match_title: 'Inter Milano vs AC Milan',
        league: 'Serie A',
        market: 'Cornere Echipă',
        prediction: 'Peste 4.5 Cornere Inter',
        odds: 1.75,
        confidence: 83,
        bookmaker: 'Casa Pariurilor',
        status: 'WIN',
        actual_result: 'Inter a obținut 6 cornere',
        match_date: '2026-08-24',
      },
      {
        id: 'pred-7',
        match_id: 'm-ucl-bayern-psg',
        match_title: 'Bayern München vs Paris Saint-Germain',
        league: 'Champions League',
        market: 'Primul Cartonaș',
        prediction: 'Primul Cartonaș - PSG (Faze de contraatac)',
        odds: 1.90,
        confidence: 74,
        bookmaker: 'Unibet',
        status: 'LOST',
        actual_result: 'Bayern a primit primul cartonaș în min 12',
        match_date: '2026-08-24',
      },
      {
        id: 'pred-8',
        match_id: 'm-liverpool-chelsea',
        match_title: 'Liverpool vs Chelsea',
        league: 'Premier League',
        market: '1X2 & Șansă Dublă',
        prediction: 'Victorie Liverpool (1 Solist)',
        odds: 1.65,
        confidence: 88,
        bookmaker: 'Superbet',
        status: 'WIN',
        actual_result: 'Scor final 2-1 Liverpool',
        match_date: '2026-08-25',
      },
      {
        id: 'pred-9',
        match_id: 'm-petrolul-otelul',
        match_title: 'Petrolul Ploiești vs Oțelul Galați',
        league: 'SuperLiga România',
        market: 'Total Goluri',
        prediction: 'Sub 2.5 Goluri',
        odds: 1.55,
        confidence: 79,
        bookmaker: 'Casa Pariurilor',
        status: 'WIN',
        actual_result: 'Scor final 0-0',
        match_date: '2026-08-25',
      },
      {
        id: 'pred-10',
        match_id: 'm-juventus-roma',
        match_title: 'Juventus vs AS Roma',
        league: 'Serie A',
        market: 'Cartonașe & Arbitru',
        prediction: 'Peste 5.5 Cartonașe Galbene',
        odds: 2.10,
        confidence: 72,
        bookmaker: 'Unibet',
        status: 'LOST',
        actual_result: 'Doar 4 cartonașe acordate',
        match_date: '2026-08-26',
      },
      {
        id: 'pred-11',
        match_id: 'm-ucl-atletico-dortmund',
        match_title: 'Atletico Madrid vs Borussia Dortmund',
        league: 'Champions League',
        market: 'Cornere Echipă',
        prediction: 'Peste 3.5 Cornere Atletico',
        odds: 1.62,
        confidence: 85,
        bookmaker: 'Superbet',
        status: 'WIN',
        actual_result: 'Atletico a avut 5 cornere',
        match_date: '2026-08-26',
      },
      {
        id: 'pred-12',
        match_id: 'm-fcsb-hermannstadt',
        match_title: 'FCSB vs FC Hermannstadt',
        league: 'SuperLiga România',
        market: '1X2 & Șansă Dublă',
        prediction: '1 Solist & Peste 1.5 Goluri',
        odds: 1.70,
        confidence: 81,
        bookmaker: 'Superbet',
        status: 'PENDING',
        actual_result: 'Meci programat',
        match_date: '2026-08-28',
      },
    ];

    const insertStmt = db.prepare(`
      INSERT INTO prediction_outcomes
      (id, match_id, match_title, league, market, prediction, odds, confidence, bookmaker, status, actual_result, match_date, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const d of defaults) {
      insertStmt.run(
        d.id,
        d.match_id,
        d.match_title,
        d.league,
        d.market,
        d.prediction,
        d.odds,
        d.confidence,
        d.bookmaker,
        d.status,
        d.actual_result || null,
        d.match_date,
        now,
        now
      );
    }
  } catch (err) {
    console.error('Error seeding prediction outcomes:', err);
  }
}

export async function getPredictionOutcomes(limit = 50): Promise<PredictionOutcome[]> {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM prediction_outcomes ORDER BY match_date DESC, created_at DESC LIMIT ?');
  const rows = stmt.all(limit) as Array<{
    id: string;
    match_id: string;
    match_title: string;
    league: string;
    market: string;
    prediction: string;
    odds: number;
    confidence: number;
    bookmaker: string;
    status: string;
    actual_result?: string;
    match_date: string;
    created_at: string;
    updated_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    matchId: r.match_id,
    matchTitle: r.match_title,
    league: r.league,
    market: r.market,
    prediction: r.prediction,
    odds: Number(r.odds),
    confidence: Number(r.confidence),
    bookmaker: r.bookmaker,
    status: r.status as OutcomeStatus,
    actualResult: r.actual_result,
    matchDate: r.match_date,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function savePredictionOutcome(outcome: Partial<PredictionOutcome>): Promise<PredictionOutcome> {
  const db = getDb();
  const id = outcome.id || `pred-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT OR REPLACE INTO prediction_outcomes
    (id, match_id, match_title, league, market, prediction, odds, confidence, bookmaker, status, actual_result, match_date, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    outcome.matchId || `m-${Date.now()}`,
    outcome.matchTitle || 'Meci Nespecificat',
    outcome.league || 'SuperLiga România',
    outcome.market || '1X2',
    outcome.prediction || 'Victorie Gazde',
    outcome.odds || 1.80,
    outcome.confidence || 75,
    outcome.bookmaker || 'Superbet',
    outcome.status || 'PENDING',
    outcome.actualResult || null,
    outcome.matchDate || now.slice(0, 10),
    outcome.createdAt || now,
    now
  );

  return {
    id,
    matchId: outcome.matchId || `m-${Date.now()}`,
    matchTitle: outcome.matchTitle || 'Meci Nespecificat',
    league: outcome.league || 'SuperLiga România',
    market: outcome.market || '1X2',
    prediction: outcome.prediction || 'Victorie Gazde',
    odds: outcome.odds || 1.80,
    confidence: outcome.confidence || 75,
    bookmaker: outcome.bookmaker || 'Superbet',
    status: outcome.status || 'PENDING',
    actualResult: outcome.actualResult,
    matchDate: outcome.matchDate || now.slice(0, 10),
    createdAt: outcome.createdAt || now,
    updatedAt: now,
  };
}

export async function updatePredictionOutcomeStatus(
  id: string,
  status: OutcomeStatus,
  actualResult?: string
): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    UPDATE prediction_outcomes
    SET status = ?, actual_result = ?, updated_at = ?
    WHERE id = ?
  `);
  stmt.run(status, actualResult || null, now, id);
}

export async function deletePredictionOutcome(id: string): Promise<boolean> {
  const db = getDb();
  const stmt = db.prepare('DELETE FROM prediction_outcomes WHERE id = ?');
  stmt.run(id);
  return true;
}

export async function getAccuracyStats(): Promise<AccuracyStats> {
  const db = getDb();
  const outcomes = await getPredictionOutcomes(200);

  const decidedOutcomes = outcomes.filter((o) => o.status === 'WIN' || o.status === 'LOST');
  const wonCount = outcomes.filter((o) => o.status === 'WIN').length;
  const lostCount = outcomes.filter((o) => o.status === 'LOST').length;
  const voidCount = outcomes.filter((o) => o.status === 'VOID').length;
  const pendingCount = outcomes.filter((o) => o.status === 'PENDING').length;
  const totalCount = outcomes.length;

  const winRate = decidedOutcomes.length > 0
    ? Number(((wonCount / decidedOutcomes.length) * 100).toFixed(1))
    : 0;

  // Calculate profit and ROI assuming flat 1 unit stake per bet
  let totalProfitUnits = 0;
  for (const o of decidedOutcomes) {
    if (o.status === 'WIN') {
      totalProfitUnits += (o.odds - 1);
    } else if (o.status === 'LOST') {
      totalProfitUnits -= 1;
    }
  }

  const roi = decidedOutcomes.length > 0
    ? Number(((totalProfitUnits / decidedOutcomes.length) * 100).toFixed(1))
    : 0;

  // Market breakdown for Recharts
  const marketMap: Record<string, { won: number; lost: number; total: number }> = {};
  for (const o of outcomes) {
    if (!marketMap[o.market]) {
      marketMap[o.market] = { won: 0, lost: 0, total: 0 };
    }
    marketMap[o.market].total += 1;
    if (o.status === 'WIN') marketMap[o.market].won += 1;
    if (o.status === 'LOST') marketMap[o.market].lost += 1;
  }

  const marketBreakdown = Object.entries(marketMap).map(([market, data]) => {
    const decided = data.won + data.lost;
    return {
      market,
      won: data.won,
      lost: data.lost,
      total: data.total,
      winRate: decided > 0 ? Number(((data.won / decided) * 100).toFixed(1)) : 0,
    };
  }).sort((a, b) => b.total - a.total);

  // Bookmaker breakdown for Recharts
  const bookmakerMap: Record<string, { won: number; lost: number; total: number; oddsSum: number }> = {};
  for (const o of outcomes) {
    const bm = o.bookmaker || 'Superbet';
    if (!bookmakerMap[bm]) {
      bookmakerMap[bm] = { won: 0, lost: 0, total: 0, oddsSum: 0 };
    }
    bookmakerMap[bm].total += 1;
    bookmakerMap[bm].oddsSum += o.odds;
    if (o.status === 'WIN') bookmakerMap[bm].won += 1;
    if (o.status === 'LOST') bookmakerMap[bm].lost += 1;
  }

  const bookmakerBreakdown = Object.entries(bookmakerMap).map(([bookmaker, data]) => {
    const decided = data.won + data.lost;
    return {
      bookmaker,
      won: data.won,
      lost: data.lost,
      total: data.total,
      winRate: decided > 0 ? Number(((data.won / decided) * 100).toFixed(1)) : 0,
      avgOdds: Number((data.oddsSum / data.total).toFixed(2)),
    };
  });

  // Confidence Tier Breakdown
  const confidenceTiers = [
    { tier: '80% - 100% (High)', min: 80, max: 100 },
    { tier: '70% - 79% (Medium)', min: 70, max: 79 },
    { tier: '< 70% (Value/Risky)', min: 0, max: 69 },
  ];

  const confidenceBreakdown = confidenceTiers.map(({ tier, min, max }) => {
    const inTier = outcomes.filter((o) => o.confidence >= min && o.confidence <= max);
    const won = inTier.filter((o) => o.status === 'WIN').length;
    const lost = inTier.filter((o) => o.status === 'LOST').length;
    const decided = won + lost;
    return {
      tier,
      won,
      lost,
      total: inTier.length,
      winRate: decided > 0 ? Number(((won / decided) * 100).toFixed(1)) : 0,
    };
  });

  // Chronological Trend over Time (Grouped by Match Date / Day)
  const dateMap: Record<string, { won: number; lost: number; total: number; profit: number }> = {};
  const sortedOutcomes = [...outcomes].sort((a, b) => a.matchDate.localeCompare(b.matchDate));

  for (const o of sortedOutcomes) {
    const dateKey = o.matchDate.slice(5); // e.g. "08-20"
    if (!dateMap[dateKey]) {
      dateMap[dateKey] = { won: 0, lost: 0, total: 0, profit: 0 };
    }
    dateMap[dateKey].total += 1;
    if (o.status === 'WIN') {
      dateMap[dateKey].won += 1;
      dateMap[dateKey].profit += (o.odds - 1);
    } else if (o.status === 'LOST') {
      dateMap[dateKey].lost += 1;
      dateMap[dateKey].profit -= 1;
    }
  }

  const trendData = Object.entries(dateMap).map(([period, data]) => {
    const decided = data.won + data.lost;
    return {
      period,
      won: data.won,
      lost: data.lost,
      total: data.total,
      winRate: decided > 0 ? Number(((data.won / decided) * 100).toFixed(1)) : 0,
      profit: Number(data.profit.toFixed(2)),
    };
  });

  return {
    totalCount,
    wonCount,
    lostCount,
    voidCount,
    pendingCount,
    winRate,
    roi,
    totalProfitUnits: Number(totalProfitUnits.toFixed(2)),
    marketBreakdown,
    bookmakerBreakdown,
    trendData,
    confidenceBreakdown,
    recentOutcomes: outcomes.slice(0, 15),
  };
}

