import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, MapPin, Info } from 'lucide-react';
import { EncabezadoUsuario, ContenidoUsuario } from '@/usuario/DisenoUsuario';
import { usarApp } from '@/contexto/AppContexto';
import { EtiquetaEstado } from '@/components/EtiquetaEstado';
import { ImagenProvisional } from '@/components/ImagenProvisional';
import { usarAvisos } from '@/components/Avisos';
import { formatearPrecio, hoyISO } from '@/lib/almacenamiento';
import { ResumenReserva } from '@/usuario/ResumenReserva';

// ============================================================
// Módulo de reservas: canchas, calendario y horarios
// ============================================================

const DIAS_SEMANA = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export function PaginaReservas() {
  const { datos, puedeReservar, reservar, iniciarCheckout } = usarApp();
  const avisar = usarAvisos();

  const hoy = hoyISO();
  const ahora = new Date();

  // Selección actual: cancha, fecha y hora
  const [canchaId, setCanchaId] = useState(datos.canchas[0]?.id ?? '');
  const [fecha, setFecha] = useState(hoy);
  const [hora, setHora] = useState<string | null>(null);
  const [paso, setPaso] = useState<'seleccion' | 'resumen'>('seleccion');

  // Mes mostrado en el calendario
  const [mesVista, setMesVista] = useState(() => {
    const d = new Date();
    return { anio: d.getFullYear(), mes: d.getMonth() };
  });

  const cancha = datos.canchas.find((c) => c.id === canchaId);

  /** Fechas que ya están llenas para la cancha seleccionada (todas las franjas tomadas) */
  const fechasOcupadas = useMemo(() => {
    const activas = datos.horarios.filter((h) => h.canchaId === canchaId && h.disponible);
    const conteo = new Map<string, number>();
    datos.reservas
      .filter(
        (r) =>
          r.canchaId === canchaId &&
          (r.estado === 'confirmada' || r.estado === 'pendiente'),
      )
      .forEach((r) => conteo.set(r.fecha, (conteo.get(r.fecha) ?? 0) + 1));
    const llenas: string[] = [];
    conteo.forEach((total, f) => {
      if (total >= activas.length) llenas.push(f);
    });
    return llenas;
  }, [datos.horarios, datos.reservas, canchaId]);

  /** Días del mes en cuadrícula de calendario (lunes a domingo) */
  const diasCalendario = useMemo(() => {
    const primero = new Date(mesVista.anio, mesVista.mes, 1);
    const desplazamiento = (primero.getDay() + 6) % 7; // Lunes = 0
    const total = new Date(mesVista.anio, mesVista.mes + 1, 0).getDate();
    const celdas: (string | null)[] = Array(desplazamiento).fill(null);
    for (let d = 1; d <= total; d++) {
      const iso = `${mesVista.anio}-${String(mesVista.mes + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      celdas.push(iso);
    }
    return celdas;
  }, [mesVista]);

  const moverMes = (delta: number) => {
    setMesVista((m) => {
      const nuevo = new Date(m.anio, m.mes + delta, 1);
      return { anio: nuevo.getFullYear(), mes: nuevo.getMonth() };
    });
  };

  const horariosDeCancha = datos.horarios
    .filter((h) => h.canchaId === canchaId)
    .sort((a, b) => a.hora.localeCompare(b.hora));

  /** Estado de cada franja: disponible, reservado o no disponible */
  const estadoFranja = (horaFranja: string, disponible: boolean): 'libre' | 'tomado' | 'apagado' => {
    if (!disponible) return 'apagado';
    // Si la fecha es hoy, deshabilitar horas que ya pasaron
    if (fecha === hoy) {
      const [h] = horaFranja.split(':').map(Number);
      if (h <= ahora.getHours()) return 'apagado';
    }
    return puedeReservar(canchaId, fecha, horaFranja) ? 'libre' : 'tomado';
  };

  const alSeleccionarHora = (h: string) => {
    setHora(h);
    setPaso('resumen');
  };

  const confirmarReserva = () => {
    if (!hora || !cancha) return;
    if (!puedeReservar(canchaId, fecha, hora)) {
      avisar('Ese horario acaba de ser reservado. Elige otro.', 'error');
      setPaso('seleccion');
      setHora(null);
      return;
    }
    // Se registra la reserva como pendiente y se pasa al pago
    const r = reservar(canchaId, fecha, hora);
    if (!r.ok || !r.reserva) {
      avisar(r.mensaje, 'error');
      return;
    }
    iniciarCheckout({
      tipo: 'reserva',
      referenciaId: r.reserva.id,
      monto: 5,
      descripcion: `${cancha.nombre} · ${fecha} ${hora}`,
    });
  };

  if (!cancha) return null;

  return (
    <>
      <EncabezadoUsuario titulo="Reservar cancha" />
      <ContenidoUsuario>
        {/* Paso 1: selección */}
        {paso === 'seleccion' && (
          <div className="space-y-6 animate-aparecer">
            {/* Selección de cancha */}
            <section>
              <h3 className="mb-3 font-display text-lg font-bold text-gray-900">
                1. Elige tu cancha
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {datos.canchas.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setCanchaId(c.id);
                      setHora(null);
                    }}
                    className={`tarjeta overflow-hidden text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                      canchaId === c.id ? 'ring-2 ring-gol-500' : ''
                    }`}
                  >
                    <ImagenProvisional
                      src={c.imagen}
                      alt={c.nombre}
                      className="h-28 w-full"
                      icono={<MapPin className="h-8 w-8" />}
                      etiqueta={c.tipo}
                    />
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-gray-900">{c.nombre}</p>
                        <span className="rounded-full bg-gol-50 px-2 py-0.5 text-xs font-bold text-gol-700 ring-1 ring-gol-200">
                          {c.tipo}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-gray-500">{c.descripcion}</p>
                      <p className="mt-2 text-sm font-bold text-gol-700">
                        {formatearPrecio(c.precioHora)} <span className="font-medium text-gray-400">/ hora</span>
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Calendario */}
            <section>
              <h3 className="mb-3 font-display text-lg font-bold text-gray-900">2. Elige la fecha</h3>
              <div className="tarjeta mx-auto max-w-sm p-4">
                <div className="mb-3 flex items-center justify-between">
                  <button
                    onClick={() => moverMes(-1)}
                    className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <p className="font-display font-bold text-gray-900">
                    {MESES[mesVista.mes]} {mesVista.anio}
                  </p>
                  <button
                    onClick={() => moverMes(1)}
                    className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray-400">
                  {DIAS_SEMANA.map((d, i) => (
                    <span key={i} className="py-1">{d}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {diasCalendario.map((iso, i) => {
                    if (!iso) return <span key={i} />;
                    const esPasado = iso < hoy;
                    const ocupado = fechasOcupadas.includes(iso);
                    const seleccionado = iso === fecha;
                    const deshabilitado = esPasado || ocupado;
                    return (
                      <button
                        key={iso}
                        disabled={deshabilitado}
                        onClick={() => {
                          setFecha(iso);
                          setHora(null);
                        }}
                        className={`aspect-square rounded-lg text-sm font-medium transition ${
                          seleccionado
                            ? 'bg-gol-600 text-white shadow'
                            : deshabilitado
                              ? 'cursor-not-allowed text-gray-300 line-through'
                              : 'text-gray-700 hover:bg-gol-50'
                        }`}
                      >
                        {Number(iso.slice(-2))}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-gray-400">
                  <Info className="h-3 w-3" />
                  Las fechas pasadas o sin horarios libres aparecen tachadas.
                </p>
              </div>
            </section>

            {/* Horarios */}
            <section>
              <h3 className="mb-3 font-display text-lg font-bold text-gray-900">
                3. Elige el horario
              </h3>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {horariosDeCancha.map((h) => {
                  const estado = estadoFranja(h.hora, h.disponible);
                  return (
                    <button
                      key={h.id}
                      disabled={estado !== 'libre'}
                      onClick={() => alSeleccionarHora(h.hora)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl py-3 text-sm font-semibold transition active:scale-[0.97] ${
                        estado === 'libre'
                          ? 'bg-gol-100 text-gol-800 ring-1 ring-gol-300 hover:bg-gol-200'
                          : estado === 'tomado'
                            ? 'cursor-not-allowed bg-red-100 text-red-400 line-through'
                            : 'cursor-not-allowed bg-gray-100 text-gray-400'
                      }`}
                    >
                      <Clock className="h-4 w-4" />
                      {h.hora}
                    </button>
                  );
                })}
              </div>
              {/* Leyenda de estados */}
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-gol-400" /> Disponible
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-red-300" /> Reservado
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-gray-300" /> No disponible
                </span>
              </div>
            </section>
          </div>
        )}

        {/* Paso 2: resumen antes de pagar */}
        {paso === 'resumen' && hora && (
          <ResumenReserva
            cancha={cancha}
            fecha={fecha}
            hora={hora}
            onVolver={() => setPaso('seleccion')}
            onConfirmar={confirmarReserva}
          />
        )}

        {/* Lista de mis reservas con su estado */}
        <MisReservas />
      </ContenidoUsuario>
    </>
  );
}


/** Sección con las reservas del usuario actual */
function MisReservas() {
  const { datos, usuarioActual } = usarApp();

  if (!usuarioActual) return null;

  const mias = datos.reservas
    .filter((r) => r.usuarioId === usuarioActual.id)
    .sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));

  return (
    <section className="mt-10">
      <h3 className="mb-3 font-display text-lg font-bold text-gray-900">
        Mis reservas
      </h3>

      {mias.length === 0 ? (
        <div className="tarjeta p-6 text-center text-sm text-gray-500">
          Aún no tienes reservas registradas.
        </div>
      ) : (
        <div className="space-y-3">
          {mias.map((r) => {
            const cancha = datos.canchas.find(
              (c) => c.id === r.canchaId
            );

            // Buscar los pagos asociados a esta reserva
            const pagosReserva = datos.pagos.filter(
              (p) => p.tipo === 'reserva' && p.referenciaId === r.id
            );

            // Calcular únicamente los pagos aprobados
            const montoPagado = pagosReserva
              .filter((p) => p.estado === 'aprobado')
              .reduce((total, p) => total + p.monto, 0);

            const anticipo = 5;
            const saldoPendiente = Math.max(r.precio - montoPagado, 0);

            const pagoEnRevision = pagosReserva.some(
              (p) => p.estado === 'pendiente'
            );

            return (
              <div
                key={r.id}
                className="tarjeta flex flex-col gap-3 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {cancha?.nombre} · {r.hora}
                    </p>

                    <p className="text-xs text-gray-500">
                      {r.codigo} · {r.fecha}
                    </p>
                  </div>

                  <EtiquetaEstado estado={r.estado} />
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-gray-200 pt-3">
                  <div>
                    <p className="text-xs text-gray-500">Precio total</p>
                    <p className="font-semibold text-gray-900">
                      {formatearPrecio(r.precio)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Anticipo requerido</p>
                    <p className="font-semibold text-gray-900">
                      {formatearPrecio(anticipo)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Monto pagado</p>
                    <p className="font-semibold text-green-600">
                      {formatearPrecio(montoPagado)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Saldo pendiente</p>
                    <p className="font-semibold text-orange-600">
                      {formatearPrecio(saldoPendiente)}
                    </p>
                  </div>
                </div>

                {pagoEnRevision && (
                  <p className="text-sm text-yellow-600">
                    Tu comprobante está pendiente de revisión.
                  </p>
                )}

                {montoPagado >= anticipo && (
                  <p className="text-sm text-green-600">
                    El anticipo ha sido aprobado.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
