'use client';

import React, { useState } from 'react';
import { X, Lock, Mail, User, CheckCircle2, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (isRegister) {
        if (!name.trim()) {
          setErrorMsg('Te rugăm să introduci numele tău.');
          setLoading(false);
          return;
        }
        const res = await register(email, name, password);
        if (res.success) {
          setSuccessMsg('Cont creat cu succes! Ești acum autentificat.');
          setTimeout(() => {
            onClose();
          }, 900);
        } else {
          setErrorMsg(res.error || 'Eroare la crearea contului.');
        }
      } else {
        const res = await login(email, password);
        if (res.success) {
          setSuccessMsg('Autentificare reușită!');
          setTimeout(() => {
            onClose();
          }, 700);
        } else {
          setErrorMsg(res.error || 'Email sau parolă incorectă.');
        }
      }
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'A apărut o problemă la procesare.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-emerald-500 rounded flex items-center justify-center text-zinc-950 font-black text-xs shadow-sm">
              <ShieldCheck className="w-4 h-4 text-zinc-950" />
            </div>
            <div>
              <h2 className="text-xs font-black uppercase tracking-wider text-white">
                {isRegister ? 'Creare Cont Utilizator' : 'Autentificare Utilizator'}
              </h2>
              <p className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider">
                Sincronizare Istoric & Setări SQLite
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-zinc-800 bg-zinc-950/50">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setErrorMsg(null);
            }}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              !isRegister
                ? 'border-b-2 border-emerald-500 text-emerald-400 bg-zinc-850'
                : 'text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent'
            }`}
          >
            Autentificare
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setErrorMsg(null);
            }}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              isRegister
                ? 'border-b-2 border-emerald-500 text-emerald-400 bg-zinc-850'
                : 'text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent'
            }`}
          >
            Înregistrare
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2.5 text-emerald-300 text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {isRegister && (
            <div className="space-y-1.5">
              <label className="text-xs uppercase font-bold text-zinc-300 tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-emerald-400" />
                Nume & Prenume
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex: Alex Popescu"
                required
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none transition-colors"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs uppercase font-bold text-zinc-300 tracking-wider flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-emerald-400" />
              Adresă Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nume@exemplu.ro"
              required
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none transition-colors font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs uppercase font-bold text-zinc-300 tracking-wider flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              Parolă (min. 6 caractere)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none transition-colors font-mono"
            />
          </div>

          {/* Account Benefits */}
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-400 space-y-1">
            <div className="flex items-center gap-1.5 text-zinc-200 font-bold uppercase tracking-wider text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Beneficii cont
            </div>
            <p className="leading-relaxed">
              Salvare automată a analizelor de meci în baza SQLite dedicată și sincronizarea configurației 9router / cheilor de acces pe orice sesiune.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {loading ? (
              <span>Se procesează...</span>
            ) : (
              <span>{isRegister ? 'Creează Contul' : 'Autentifică-te'}</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
