'use client';

import React, { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { RefreshCcw } from 'lucide-react'; // Mudamos Loader2 por RefreshCcw que é garantido

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    // Se terminou de carregar e não está autenticado, manda para o login
    if (!loading && !isAuthenticated) {
      window.location.href = '/login';
    }
  }, [isAuthenticated, loading]);

  // Enquanto verifica o login, mostra uma tela de carregamento simples
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
        <div className="text-center">
          <RefreshCcw className="w-8 h-8 animate-spin text-emerald-400 mx-auto" />
          <p className="mt-4 text-slate-400 font-medium">Verificando acesso...</p>
        </div>
      </div>
    );
  }

  // Se não estiver autenticado, não mostra nada (o useEffect vai redirecionar)
  if (!isAuthenticated) {
    return null;
  }

  // Se chegou aqui, está liberado!
  return <>{children}</>;
}