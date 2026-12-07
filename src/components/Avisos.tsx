import { createContext, useCallback, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

// ============================================================
// Sistema de avisos flotantes (toasts) para el feedback de acciones
// ============================================================

interface Aviso {
  id: number;
  mensaje: string;
  tipo: 'exito' | 'error';
}

const ContextoAvisos = createContext<(mensaje: string, tipo?: 'exito' | 'error') => void>(() => {});

export function ProveedorAvisos({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);

  const mostrarAviso = useCallback((mensaje: string, tipo: 'exito' | 'error' = 'exito') => {
    const id = Date.now() + Math.random();
    setAvisos((prev) => [...prev, { id, mensaje, tipo }]);
    setTimeout(() => setAvisos((prev) => prev.filter((a) => a.id !== id)), 3500);
  }, []);

  return (
    <ContextoAvisos.Provider value={mostrarAviso}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4">
        {avisos.map((a) => (
          <div
            key={a.id}
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-2 rounded-xl px-4 py-3 shadow-lg ring-1 animate-aparecer ${
              a.tipo === 'exito'
                ? 'bg-white text-gray-800 ring-gol-200'
                : 'bg-white text-gray-800 ring-red-200'
            }`}
          >
            {a.tipo === 'exito' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gol-600" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
            )}
            <p className="flex-1 text-sm font-medium">{a.mensaje}</p>
            <button
              onClick={() => setAvisos((prev) => prev.filter((x) => x.id !== a.id))}
              className="text-gray-400 transition hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ContextoAvisos.Provider>
  );
}

/** Hook para mostrar avisos desde cualquier componente */
export function usarAvisos() {
  return useContext(ContextoAvisos);
}
