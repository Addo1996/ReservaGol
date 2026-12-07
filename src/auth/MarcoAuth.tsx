import type { ReactNode } from 'react';
import { Logo } from '@/components/Logo';

/** Marco de la pantalla de autenticación con fondo degradado deportivo */
export function MarcoAuth({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-carbón-900 via-carbón-950 to-gol-950">
      <header className="flex items-center justify-center px-6 pt-8">
        <Logo oscuro />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-8">{children}</main>
      <footer className="pb-6 text-center text-xs text-white/40">
        ReservaGol — Prototipo de demostración
      </footer>
    </div>
  );
}
