import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

// ============================================================
// Navegación sencilla basada en el hash de la URL (#/ruta)
// ============================================================

export const RUTA = {
  inicio: 'inicio',
  reservas: 'reservas',
  tienda: 'tienda',
  notificaciones: 'notificaciones',
  perfil: 'perfil',
} as const;

export type Navegacion = {
  ruta: string;
  etiqueta: string;
  badge?: number;
};

const ContextoRutas = createContext<{
  rutaActual: string;
  navegar: (ruta: string) => void;
}>({ rutaActual: RUTA.inicio, navegar: () => {} });

function rutaDesdeHash(): string {
  return window.location.hash.replace(/^#\/?/, '') || RUTA.inicio;
}

export function ProveedorRutas({ children }: { children: ReactNode }) {
  const [rutaActual, setRutaActual] = useState(rutaDesdeHash);

  useEffect(() => {
    const alCambiar = () => {
      setRutaActual(rutaDesdeHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, []);

  const navegar = (ruta: string) => {
    window.location.hash = `/${ruta}`;
    setRutaActual(ruta);
    window.scrollTo({ top: 0 });
  };

  return <ContextoRutas.Provider value={{ rutaActual, navegar }}>{children}</ContextoRutas.Provider>;
}

export function useNavigate() {
  return useContext(ContextoRutas);
}
