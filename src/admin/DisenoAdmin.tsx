import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Clock,
  Package,
  Boxes,
  CreditCard,
  BarChart3,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { usarApp } from '@/contexto/AppContexto';

// ============================================================
// Diseño del panel administrativo: menú lateral + contenido
// ============================================================

export type SeccionAdmin =
  | 'dashboard'
  | 'reservas'
  | 'horarios'
  | 'productos'
  | 'inventario'
  | 'pagos'
  | 'reportes';

export const SECCIONES: { id: SeccionAdmin; etiqueta: string; icono: ReactNode }[] = [
  { id: 'dashboard', etiqueta: 'Dashboard', icono: <LayoutDashboard className="h-5 w-5" /> },
  { id: 'reservas', etiqueta: 'Reservas', icono: <CalendarDays className="h-5 w-5" /> },
  { id: 'horarios', etiqueta: 'Horarios', icono: <Clock className="h-5 w-5" /> },
  { id: 'productos', etiqueta: 'Productos', icono: <Package className="h-5 w-5" /> },
  { id: 'inventario', etiqueta: 'Inventario', icono: <Boxes className="h-5 w-5" /> },
  { id: 'pagos', etiqueta: 'Pagos', icono: <CreditCard className="h-5 w-5" /> },
  { id: 'reportes', etiqueta: 'Reportes', icono: <BarChart3 className="h-5 w-5" /> },
];

interface Props {
  seccion: SeccionAdmin;
  onCambiar: (s: SeccionAdmin) => void;
  children: ReactNode;
}

export function DisenoAdmin({ seccion, onCambiar, children }: Props) {
  const { cerrarSesion } = usarApp();
  const [menuMovil, setMenuMovil] = useState(false);

  const contenido = (
    <>
      {/* Menú lateral (escritorio) */}
      <aside className="hidden w-60 shrink-0 flex-col bg-carbón-900 p-4 md:flex">
        <div className="px-2 py-4">
          <Logo oscuro />
        </div>
        <nav className="mt-6 flex-1 space-y-1">
          {SECCIONES.map((s) => (
            <button
              key={s.id}
              onClick={() => onCambiar(s.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                seccion === s.id
                  ? 'bg-gol-600 text-white shadow'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {s.icono}
              {s.etiqueta}
            </button>
          ))}
        </nav>
        <button
          onClick={cerrarSesion}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
        >
          <LogOut className="h-5 w-5" /> Cerrar sesión
        </button>
      </aside>

      {/* Encabezado móvil con botón de menú */}
      <div className="sticky top-0 z-40 flex items-center justify-between bg-carbón-900 px-4 py-3 md:hidden">
        <Logo oscuro compacto />
        <button
          onClick={() => setMenuMovil(true)}
          className="rounded-lg p-2 text-white transition hover:bg-white/10"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      <main className="flex-1 p-4 md:p-8">{children}</main>

      {/* Menú lateral deslizante (móvil) */}
      {menuMovil && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={() => setMenuMovil(false)}>
          <div className="absolute inset-0 bg-black/50 animate-aparecer" />
          <aside
            className="absolute inset-y-0 left-0 flex w-64 flex-col bg-carbón-900 p-4 animate-aparecer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2 py-3">
              <Logo oscuro />
              <button onClick={() => setMenuMovil(false)} className="p-1 text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1">
              {SECCIONES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    onCambiar(s.id);
                    setMenuMovil(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    seccion === s.id
                      ? 'bg-gol-600 text-white'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {s.icono}
                  {s.etiqueta}
                </button>
              ))}
            </nav>
            <button
              onClick={cerrarSesion}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
            >
              <LogOut className="h-5 w-5" /> Cerrar sesión
            </button>
          </aside>
        </div>
      )}
    </>
  );

  return <div className="flex min-h-screen bg-gray-100">{contenido}</div>;
}
