'use client';

import { safeParseJsonResponse } from '@/app/applet/lib/api-helper';

import React, { useState, useEffect, useCallback } from 'react';
import { KnowledgeDoc } from '@/types/analysis';
import {
  Brain,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Tag,
  BookOpen,
  Sparkles,
  RefreshCw,
  Search,
  Sliders,
  Flame,
  ShieldAlert,
  HelpCircle,
} from 'lucide-react';

export function KnowledgeVaultView() {
  const [docs, setDocs] = useState<KnowledgeDoc[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Doc Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<KnowledgeDoc['category']>('corners');
  const [newTags, setNewTags] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newSourceNote, setNewSourceNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;
    const runFetch = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/knowledge');
        const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
        if (!isCancelled && json.success && Array.isArray(json.data)) {
          setDocs(json.data);
        }
      } catch (err) {
        console.error('Failed fetching knowledge docs:', err);
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    runFetch();

    return () => {
      isCancelled = true;
    };
  }, []);

  const handleToggleDoc = async (id: string, currentActive: boolean) => {
    try {
      const nextActive = !currentActive;
      setDocs((prev) =>
        prev.map((d) => (d.id === id ? { ...d, isActive: nextActive } : d))
      );

      await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle',
          id,
          isActive: nextActive,
        }),
      });

      setNotification(`Documentul "${docs.find((d) => d.id === id)?.title}" este acum ${nextActive ? 'ACTIV în Brain' : 'DEZACTIVAT'}.`);
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      console.error('Error toggling doc:', err);
    }
  };

  const handleDeleteDoc = async (id: string, title: string) => {
    if (!window.confirm(`Sigur dorești să ștergi materialul de specialitate "${title}"?`)) {
      return;
    }

    try {
      setDocs((prev) => prev.filter((d) => d.id !== id));
      await fetch(`/api/knowledge?id=${id}`, { method: 'DELETE' });
      setNotification(`Documentul "${title}" a fost șters.`);
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      console.error('Error deleting doc:', err);
    }
  };

  const handleCreateDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    setIsSubmitting(true);
    try {
      const tagsArray = newTags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

      const res = await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          category: newCategory,
          tags: tagsArray,
          content: newContent.trim(),
          sourceNote: newSourceNote.trim() || 'Material NotebookLM Specialitate',
          isActive: true,
        }),
      });

      const _parsed = await safeParseJsonResponse(res);
      const json = _parsed.data || {};
      if (json.success && json.data) {
        setDocs((prev) => [json.data, ...prev]);
        setIsAddModalOpen(false);
        setNewTitle('');
        setNewContent('');
        setNewTags('');
        setNewSourceNote('');
        setNotification('Material de specialitate adăugat cu succes în creierul agenților!');
        setTimeout(() => setNotification(null), 3000);
      }
    } catch (err) {
      console.error('Error creating doc:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredDocs = docs.filter((d) => {
    const matchesSearch =
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'all' || d.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const getCategoryColor = (cat: KnowledgeDoc['category']) => {
    switch (cat) {
      case 'corners':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'cards':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'bookmakers':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'tactics':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      default:
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" id="knowledge-vault-section">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-xl backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 text-[11px] font-black uppercase tracking-wider">
              NotebookLM Brain • RAG Vault
            </span>
            <span className="text-zinc-500 text-xs">•</span>
            <span className="text-zinc-400 text-xs font-medium">Materiale de Specialitate</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2">
            <span>Creierul & Cunoștințele Analiștilor</span>
            <Brain className="w-5 h-5 text-purple-400" />
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5 max-w-2xl">
            Materiale cantitative pe cornere, arbitri români (Kovacs, Feșnic, Bîrsan), &quot;Primul Cartonaș&quot; și exploatarea cotelor Superbet / Casa Pariurilor.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-lg shadow-purple-900/30 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Adaugă Material Nou</span>
          </button>
        </div>
      </div>

      {notification && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
        <div className="flex items-center gap-2 bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800 text-xs w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-zinc-400" />
          <input
            type="text"
            placeholder="Caută în materiale (ex: cornere, kovacs, xG)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-zinc-200 placeholder-zinc-500 focus:outline-none text-xs w-full"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          {[
            { id: 'all', label: 'Toate' },
            { id: 'corners', label: '🚩 Cornere' },
            { id: 'cards', label: '🟨 Cartonașe & Arbitri' },
            { id: 'bookmakers', label: '🏢 Anti-Bookmaker' },
            { id: 'tactics', label: '♟️ Formă & xG' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-zinc-100 text-zinc-950 font-black'
                  : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Docs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDocs.map((doc) => (
          <div
            key={doc.id}
            id={`kb-doc-${doc.id}`}
            className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
              doc.isActive
                ? 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700 shadow-xl'
                : 'bg-zinc-950/40 border-zinc-900 opacity-60'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border ${getCategoryColor(
                      doc.category
                    )}`}
                  >
                    {doc.category.toUpperCase()}
                  </span>

                  <span className="text-[10px] text-zinc-500 font-mono">
                    {doc.sourceNote || 'NotebookLM Material'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleDoc(doc.id, doc.isActive)}
                    title={doc.isActive ? 'Dezactivează din Prompt' : 'Activează în Prompt'}
                    className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors ${
                      doc.isActive
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-zinc-800 text-zinc-500 border border-zinc-700'
                    }`}
                  >
                    {doc.isActive ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Activ</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Inactiv</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteDoc(doc.id, doc.title)}
                    className="p-1.5 rounded-md hover:bg-rose-500/20 text-zinc-500 hover:text-rose-400 transition-colors"
                    title="Șterge material"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="text-sm font-black text-white tracking-tight mt-3">
                {doc.title}
              </h3>

              <div className="mt-3 p-3 rounded-xl bg-zinc-950/80 border border-zinc-800/80 font-mono text-[11px] text-zinc-300 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-line">
                {doc.content}
              </div>
            </div>

            {/* Tags Strip */}
            <div className="mt-4 pt-3 border-t border-zinc-800/80 flex flex-wrap items-center gap-1.5">
              {doc.tags.map((tag, tIdx) => (
                <span
                  key={tIdx}
                  className="px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-400 text-[10px] font-mono"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add Document Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-black text-white">Adaugă Material de Specialitate</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-zinc-500 hover:text-zinc-300 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateDoc} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                  Titlu Document
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Metodologia Primului Cartonaș Galben în Derby-uri"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                    Categorie
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as KnowledgeDoc['category'])}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="corners">🚩 Cornere (Linii 3.5 / 4.5)</option>
                    <option value="cards">🟨 Cartonașe & Arbitri</option>
                    <option value="bookmakers">🏢 Anti-Bookmaker</option>
                    <option value="tactics">♟️ Tactică & 5 Meciuri</option>
                    <option value="general">📚 General</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                    Sursă / Notă
                  </label>
                  <input
                    type="text"
                    placeholder="ex: NotebookLM Modul Arbitraj"
                    value={newSourceNote}
                    onChange={(e) => setNewSourceNote(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                  Taguri (separate prin virgulă)
                </label>
                <input
                  type="text"
                  placeholder="ex: cornere, flancuri, superbet, kovacs"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                  Conținut Teoretic & Reguli pentru Analiști
                </label>
                <textarea
                  required
                  rows={6}
                  placeholder="Scrie regulile cantitative, indicatorii de meci, statisticile cheie și instrucțiunile pentru modelul AI..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white font-mono placeholder-zinc-600 focus:outline-none focus:border-purple-500 leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-300"
                >
                  Anulează
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5"
                >
                  {isSubmitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>Salvează în Brain</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
