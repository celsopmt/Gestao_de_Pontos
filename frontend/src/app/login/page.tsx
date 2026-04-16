'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { CalendarDays, Lock, Mail, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      window.location.href = '/';
    } catch (err: any) {
      alert('E-mail ou senha incorretos');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 font-sans">
      <style jsx global>{`
        /* MATAR QUALQUER ESTILO DO NAVEGADOR NO SOCO */
        input {
          all: unset !important; /* Reseta o campo totalmente */
          box-sizing: border-box !important;
          width: 100% !important;
          height: 60px !important;
          background-color: #0f172a !important;
          border: 1px solid #334155 !important;
          border-radius: 20px !important; /* Borda bem redonda */
          color: white !important;
          padding: 0 1rem 0 3.5rem !important;
          font-family: sans-serif !important;
        }
        input:focus {
          border-color: #10b981 !important;
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2) !important;
        }
        /* Bloquear o azul do Chrome */
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0px 1000px #0f172a inset !important;
          -webkit-text-fill-color: white !important;
          border-radius: 20px !important;
        }
      `}</style>

      <div className="max-w-md w-full relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-500/10 rounded-3xl border border-emerald-500/20 mb-6">
            <CalendarDays className="w-10 h-10 text-emerald-400" />
          </div>
          <h1 className="text-4xl font-black text-white italic tracking-tighter">Gestão de <span className="text-emerald-400">Ponto</span></h1>
        </div>

        <div className="bg-[#0f172a]/60 backdrop-blur-xl rounded-[40px] p-10 border border-white/5 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">
            <div className="relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Usuário de Acesso</label>
              <Mail className="absolute left-5 top-[46px] text-slate-500 z-10" size={20} />
              <input
                type="email"
                name="user_email_sec"
                id="user_email_sec"
                autoComplete="new-password"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
              />
            </div>

            <div className="relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Chave de Segurança</label>
              <Lock className="absolute left-5 top-[46px] text-slate-500 z-10" size={20} />
              <input
                type="password"
                name="user_pass_sec"
                id="user_pass_sec"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 transition-all">
              {loading ? 'AUTENTICANDO...' : 'ACESSAR PAINEL'} <ArrowRight size={20} />
            </button>
          </form>

          <div className="mt-8 text-center pt-6 border-t border-white/5">
            <Link href="/register" className="text-sm text-slate-500 font-medium">
              Não tem conta? <span className="text-emerald-400 font-bold underline">Criar Agora</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}