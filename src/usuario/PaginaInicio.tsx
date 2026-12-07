import { CalendarPlus, CalendarDays, Store, History, Bell, ChevronRight, MapPin, Clock, Trophy } from 'lucide-react';
import { useNavigate, RUTA } from '@/navegacion';
import { EncabezadoUsuario, ContenidoUsuario } from '@/usuario/DisenoUsuario';
import { usarApp } from '@/contexto/AppContexto';
import { ImagenProvisional } from '@/components/ImagenProvisional';
import { EtiquetaEstado } from '@/components/EtiquetaEstado';
import { formatearFecha, formatearPrecio, hoyISO } from '@/lib/almacenamiento';

/** Panel principal del usuario: bienvenida, acceso rápido y próximas reservas */
export function PaginaInicio() {
  const { datos, usuarioActual } = usarApp();
  const { navegar } = useNavigate();

  if (!usuarioActual) return null;
  const hoy = hoyISO();

  const misReservas = datos.reservas
    .filter((r) => r.usuarioId === usuarioActual.id)
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));

  const proximas = misReservas.filter((r) => r.fecha >= hoy && r.estado !== 'rechazada' && r.estado !== 'cancelada');
  const historial = misReservas.filter((r) => r.fecha < hoy || r.estado === 'rechazada' || r.estado === 'cancelada').reverse();
  const noLeidas = datos.notificaciones.filter((n) => n.usuarioId === usuarioActual.id && !n.leida).length;

  return (
    <>
      <EncabezadoUsuario titulo="Inicio" />
      <ContenidoUsuario>
        {/* Bienvenida + imagen principal de la cancha (espacio provisional) */}
        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-carbón-900 to-gol-950 shadow-md animate-deslizar-arriba">
          <div className="relative h-40 sm:h-52">
            <ImagenProvisional
              src="/images/cancha-principal.jpg"
              alt="Cancha principal de ReservaGol"
              className="h-full w-full opacity-40"
              icono={<Trophy className="h-12 w-12" />}
              etiqueta="Imagen de la cancha"
            />
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-carbón-950/90 to-transparent p-5">
              <p className="text-sm text-white/70">¡Hola, {usuarioActual.nombre}!</p>
              <h2 className="font-display text-2xl font-bold text-white">
                Bienvenido de nuevo
              </h2>
            </div>
          </div>
          <div className="p-5">
            <button onClick={() => navegar(RUTA.reservas)} className="btn-primario w-full py-3 sm:w-auto sm:px-8">
              <CalendarPlus className="h-5 w-5" />
              Reservar cancha
            </button>
          </div>
        </section>

        {/* Accesos rápidos */}
        <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            onClick={() => navegar(RUTA.reservas)}
            className="tarjeta group flex flex-col items-start gap-2 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gol-100 text-gol-700">
              <CalendarDays className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-gray-800">Mis reservas</span>
          </button>
          <button
            onClick={() => navegar(RUTA.tienda)}
            className="tarjeta group flex flex-col items-start gap-2 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Store className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-gray-800">Tienda</span>
          </button>
          <button
            onClick={() => navegar(RUTA.notificaciones)}
            className="tarjeta group flex flex-col items-start gap-2 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <Bell className="h-5 w-5" />
              {noLeidas > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {noLeidas}
                </span>
              )}
            </span>
            <span className="text-sm font-semibold text-gray-800">Notificaciones</span>
          </button>
          <button
            onClick={() => navegar(RUTA.reservas)}
            className="tarjeta group flex flex-col items-start gap-2 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
              <History className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-gray-800">Historial</span>
          </button>
        </section>

        {/* Próximas reservas */}
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-gray-900">Próximas reservas</h3>
            <button
              onClick={() => navegar(RUTA.reservas)}
              className="flex items-center text-sm font-medium text-gol-600 hover:underline"
            >
              Ver todas <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          {proximas.length === 0 ? (
            <div className="tarjeta flex flex-col items-center gap-2 p-8 text-center">
              <CalendarDays className="h-8 w-8 text-gray-300" />
              <p className="text-sm text-gray-500">No tienes reservas próximas.</p>
              <button onClick={() => navegar(RUTA.reservas)} className="btn-primario mt-2">
                Reservar ahora
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {proximas.map((reserva) => {
                const cancha = datos.canchas.find((c) => c.id === reserva.canchaId);
                return (
                  <div key={reserva.id} className="tarjeta flex items-center gap-4 p-4">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-gol-600 text-white">
                      <span className="text-[10px] uppercase leading-none opacity-80">
                        {formatearFecha(reserva.fecha).split(' ')[1]}
                      </span>
                      <span className="font-display text-lg font-bold leading-tight">
                        {formatearFecha(reserva.fecha).split(' ')[0]}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-gray-900">{cancha?.nombre}</p>
                      <p className="flex flex-wrap items-center gap-x-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {cancha?.tipo}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {reserva.hora}
                        </span>
                      </p>
                    </div>
                    <EtiquetaEstado estado={reserva.estado} />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Historial de reservas */}
        {historial.length > 0 && (
          <section className="mt-8">
            <h3 className="mb-3 font-display text-lg font-bold text-gray-900">Historial</h3>
            <div className="space-y-2">
              {historial.slice(0, 5).map((reserva) => {
                const cancha = datos.canchas.find((c) => c.id === reserva.canchaId);
                return (
                  <div key={reserva.id} className="tarjeta flex items-center justify-between gap-3 p-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-800">
                        {cancha?.nombre} · {reserva.hora}
                      </p>
                      <p className="text-xs text-gray-500">{formatearFecha(reserva.fecha)}</p>
                    </div>
                    <EtiquetaEstado estado={reserva.estado} />
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </ContenidoUsuario>
    </>
  );
}
