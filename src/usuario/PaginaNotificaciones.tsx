import { Bell, CalendarDays, CreditCard, ShoppingBag, AlarmClock, CheckCheck } from 'lucide-react';
import { EncabezadoUsuario, ContenidoUsuario } from '@/usuario/DisenoUsuario';
import { usarApp } from '@/contexto/AppContexto';
import { useEffect } from 'react';

// ============================================================
// Módulo de notificaciones internas (simuladas)
// ============================================================

const ICONOS = {
  reserva: <CalendarDays className="h-5 w-5" />,
  pago: <CreditCard className="h-5 w-5" />,
  tienda: <ShoppingBag className="h-5 w-5" />,
  recordatorio: <AlarmClock className="h-5 w-5" />,
};

const COLORES = {
  reserva: 'bg-gol-100 text-gol-700',
  pago: 'bg-amber-100 text-amber-700',
  tienda: 'bg-sky-100 text-sky-700',
  recordatorio: 'bg-violet-100 text-violet-700',
};

export function PaginaNotificaciones() {
  const { datos, usuarioActual, marcarNotificacionesLeidas } = usarApp();
  if (!usuarioActual) return null;

  const mias = datos.notificaciones
    .filter((n) => n.usuarioId === usuarioActual.id)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  // Marcar como leídas al abrir la sección
  useEffect(() => {
    const t = setTimeout(() => marcarNotificacionesLeidas(usuarioActual.id), 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <EncabezadoUsuario titulo="Notificaciones" />
      <ContenidoUsuario>
        {mias.length === 0 ? (
          <div className="tarjeta flex flex-col items-center gap-2 p-10 text-center">
            <Bell className="h-10 w-10 text-gray-300" />
            <p className="text-sm text-gray-500">No tienes notificaciones por ahora.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {mias.map((n) => (
              <div
                key={n.id}
                className={`tarjeta flex items-start gap-3 p-4 ${!n.leida ? 'ring-1 ring-gol-300' : ''}`}
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${COLORES[n.tipo]}`}>
                  {ICONOS[n.tipo]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-900">{n.titulo}</p>
                  <p className="text-sm text-gray-500">{n.mensaje}</p>
                  <p className="mt-1 text-[11px] text-gray-400">
                    {new Date(n.fecha).toLocaleString('es', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                {!n.leida && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-gol-500" />}
              </div>
            ))}
          </div>
        )}
        {mias.some((n) => !n.leida) && (
          <button
            onClick={() => marcarNotificacionesLeidas(usuarioActual.id)}
            className="btn-secundario mx-auto mt-4 flex items-center gap-2"
          >
            <CheckCheck className="h-4 w-4" /> Marcar todo como leído
          </button>
        )}
      </ContenidoUsuario>
    </>
  );
}
