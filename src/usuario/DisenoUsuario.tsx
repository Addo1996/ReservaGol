import { useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate, Navegacion, RUTA } from '@/navegacion';
import {
  Home,
  CalendarDays,
  Store,
  ShoppingBag,
  Bell,
  User as UserIcon,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { usarApp } from '@/contexto/AppContexto';

/** Iconos para cada ruta del área de usuario */
const ICONOS: Record<string, ReactNode> = {
  [RUTA.inicio]: <Home className="h-5 w-5" />,
  [RUTA.reservas]: <CalendarDays className="h-5 w-5" />,
  [RUTA.tienda]: <Store className="h-5 w-5" />,
  [RUTA.perfil]: <UserIcon className="h-5 w-5" />,
};

/** Menús inferiores distintos para tienda y perfil según contexto */
function itemsUsuario(carritoCount: number, notifNoLeidas: number): Navegacion[] {
  return [
    { ruta: RUTA.inicio, etiqueta: 'Inicio' },
    { ruta: RUTA.reservas, etiqueta: 'Reservas' },
    { ruta: RUTA.tienda, etiqueta: 'Tienda', badge: carritoCount || undefined },
    { ruta: RUTA.notificaciones, etiqueta: 'Novedades', badge: notifNoLeidas || undefined },
    { ruta: RUTA.perfil, etiqueta: 'Perfil' },
  ];
}

/** Navegación inferior (móvil) para el área de usuario */
export function NavegacionInferior() {
  const { navegar, rutaActual } = useNavigate();
  const { carrito, datos, usuarioActual } = usarApp();
  const noLeidas = datos.notificaciones.filter(
    (n) => n.usuarioId === usuarioActual?.id && !n.leida,
  ).length;
  const items = itemsUsuario(
    carrito.reduce((s, i) => s + i.cantidad, 0),
    noLeidas,
  );

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur md:hidden">
      <div className="flex">
        {items.map((item) => {
          const activo = rutaActual === item.ruta;
          return (
            <button
              key={item.ruta}
              onClick={() => navegar(item.ruta)}
              className={`relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition ${
                activo ? 'text-gol-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {item.ruta === RUTA.tienda ? (
                <ShoppingBag className="h-5 w-5" />
              ) : item.ruta === RUTA.notificaciones ? (
                <Bell className="h-5 w-5" />
              ) : (
                ICONOS[item.ruta]
              )}
              {item.etiqueta}
              {item.badge !== undefined && (
                <span className="absolute right-[22%] top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/** Barra superior con título y acciones (móvil) + menú lateral (escritorio) */
export function EncabezadoUsuario({ titulo }: { titulo: string }) {
  const { navegar } = useNavigate();
  const { carrito, datos, usuarioActual, cerrarSesion } = usarApp();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const noLeidas = datos.notificaciones.filter(
    (n) => n.usuarioId === usuarioActual?.id && !n.leida,
  ).length;
  const items = itemsUsuario(
    carrito.reduce((s, i) => s + i.cantidad, 0),
    noLeidas,
  );

  return (
    <header className="sticky top-0 z-40 bg-white/95 shadow-sm ring-1 ring-gray-200 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <button onClick={() => navegar(RUTA.inicio)} className="md:hidden">
          <Logo compacto />
        </button>
        <h1 className="hidden font-display text-xl font-bold text-gray-900 md:block">{titulo}</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navegar(RUTA.notificaciones)}
            className="relative rounded-full p-2 text-gray-500 transition hover:bg-gray-100"
          >
            <Bell className="h-5 w-5" />
            {noLeidas > 0 && (
              <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500" />
            )}
          </button>
          <button
            onClick={() => navegar(RUTA.tienda)}
            className="relative rounded-full p-2 text-gray-500 transition hover:bg-gray-100"
          >
            <ShoppingBag className="h-5 w-5" />
            {carrito.length > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gol-600 px-1 text-[10px] font-bold text-white">
                {carrito.reduce((s, i) => s + i.cantidad, 0)}
              </span>
            )}
          </button>
          {/* Menú de usuario (escritorio) */}
          <div className="relative hidden md:block">
            <button
              onClick={() => setMenuAbierto((v) => !v)}
              className="flex items-center gap-2 rounded-full bg-gray-100 py-1.5 pl-1.5 pr-3 transition hover:bg-gray-200"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gol-600 text-xs font-bold text-white">
                {usuarioActual?.nombre.charAt(0)}
                {usuarioActual?.apellidos.charAt(0)}
              </span>
              {menuAbierto ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            {menuAbierto && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white p-2 shadow-lg ring-1 ring-gray-200 animate-aparecer">
                <p className="px-3 py-2 text-xs text-gray-400">
                  {usuarioActual?.nombre} {usuarioActual?.apellidos}
                </p>
                {items.map((item) => (
                  <button
                    key={item.ruta}
                    onClick={() => {
                      navegar(item.ruta);
                      setMenuAbierto(false);
                    }}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-100"
                  >
                    {item.etiqueta}
                  </button>
                ))}
                <button
                  onClick={cerrarSesion}
                  className="mt-1 block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut className="mr-2 inline h-4 w-4" />
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

/** Contenedor de página del área de usuario con padding para la barra inferior */
export function ContenidoUsuario({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-5xl px-4 pb-24 pt-6 md:pb-10">{children}</main>;
}
