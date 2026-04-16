'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { CalendarDays, Lock, Mail, User, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) { alert('As senhas não coincidem'); return; }
    setLoading(true);
    try {
      await register(name, email, password);
      window.location.href = '/';
    } catch (err: any) {
      alert('Erro ao criar conta');
    } finally { setLoading(false); }
  };

  // ESTILO DE FORÇA BRUTA PARA AS BORDAS
  const hardStyle = {
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '20px',
    color: 'white',
    width: '100%',
    height: '56px',
    padding: '0 1rem 0 3.5rem',
    outline: 'none',
    boxSizing: 'border-box',
    appearance: 'none',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4">
      <style jsx global>{`
        /* MATA O QUADRADO AZUL/BRANCO DO CHROME */
        input:-webkit-autofill,
        input:-webkit-autofill:hover, 
        input:-webkit-autofill:focus {
          -webkit-text-fill-color: white !important;
          -webkit-box-shadow: 0 0 0px 1000px #0f172a inset !important;
          border: 1px solid #334155 !important;
          border-radius: 20px !important;
          transition: background-color 5000s ease-in-out 0s;
        }
        /* REMOVE O OUTLINE DE FOCO PADRÃO */
        input:focus {
          outline: none !important;
          border-color: #10b981 !important;
        }
      `}</style>

      <div className="max-w-md w-full relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-500/10 rounded-3xl border border-emerald-500/20 mb-6 shadow-2xl">
            <CalendarDays className="w-10 h-10 text-emerald-400" />
          </div>
          <h1 className="text-4xl font-black text-white italic tracking-tighter">Gestão de <span className="text-emerald-400">Ponto</span></h1>
        </div>

        <div className="bg-[#0f172a]/60 backdrop-blur-xl rounded-[40px] p-10 border border-white/5 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="new-password">

            <div className="relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Nome Completo</label>
              <User className="absolute left-5 top-[43px] text-slate-500 z-10" size={18} />
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} style={hardStyle as any} placeholder="Ex: Celso Ricardo" required />
            </div>

            <div className="relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">E-mail</label>
              <Mail className="absolute left-5 top-[43px] text-slate-500 z-10" size={18} />
              <input type="email" name="reg_email" id="reg_email" value={email} onChange={(e) => setEmail(e.target.value)} style={hardStyle as any} placeholder="seu@email.com" required autoComplete="off" />
            </div>

            <div className="relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Senha</label>
              <Lock className="absolute left-5 top-[43px] text-slate-500 z-10" size={18} />
              <input type="password" name="reg_pass" id="reg_pass" value={password} onChange={(e) => setPassword(e.target.value)} style={hardStyle as any} placeholder="••••••••" required autoComplete="new-password" />
            </div>

            <div className="relative">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Confirmar Senha</label>
              <Lock className="absolute left-5 top-[43px] text-slate-500 z-10" size={18} />
              <input type="password" name="reg_pass_conf" id="reg_pass_conf" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={hardStyle as any} placeholder="••••••••" required autoComplete="new-password" />
            </div>

            <button type="submit" disabled={loading} className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 transition-all mt-4 shadow-lg shadow-emerald-500/20">
              {loading ? 'CRIANDO...' : 'FINALIZAR CADASTRO'} <ArrowRight size={20} />
            </button>
          </form>

          <div className="mt-8 text-center pt-6 border-t border-white/5">
            <Link href="/login" className="text-sm text-slate-500 font-medium">
              Já tem conta? <span className="text-emerald-400 font-bold underline">Voltar para Login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}