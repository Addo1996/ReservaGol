import { useState } from 'react';
import { Search, CalendarDays, User } from 'lucide-react';
import { usarApp } from '@/contexto/AppContexto';
import { EtiquetaEstado } from '@/components/EtiquetaEstado';
import { usarAvisos } from '@/components/Avisos';
import { ModalConfirmacion } from '@/components/ModalConfirmacion';
import { formatearPrecio, formatearFecha } from '@/lib/almacenamiento';
import type { EstadoReserva } from '@/types';

/** Gestión de reservas: ver, cambiar estado y revisar pagos relacionados */
export function AdminReservas() {
  const { datos, cambiarEstadoReserva } = usarApp();
  const avisar = usarAvisos();
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<'todas' | EstadoReserva>('todas');
  const [cancelarId, setCancelarResultado] = useState<string | null>(null);

  const reservas = datos.reservas
    .filter((r) => {
      const cliente = datos.usuarios.find((u) => u.id === r.usuarioId);
      const texto = `${r.codigo} ${cliente?.nombre} ${cliente?.apellidos} ${r.fecha}`.toLowerCase();
      const coincide = texto.includes(busqueda.toLowerCase());
      return coincide && (filtro === 'todas' || r.estado === filtro);
    })
    .sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));

  const opciones: ('todas' | EstadoReserva)[] = ['todas', 'pendiente', 'confirmada', 'rechazada', 'cancelada'];

  return (
    <div className="animate-aparecer">
      <h2 className="mb-1 font-display text-2xl font-bold text-gray-900">Gestión de reservas</h2>
      <p className="mb-6 text-sm text-gray-500">Revisa, confirma o rechaza las reservas.</p>

      {/* Búsqueda y filtro */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            className="campo pl-10"
            placeholder="Buscar por código, cliente o fecha..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <select className="campo sm:w-44" value={filtro} onChange={(e) => setFiltro(e.target.value as typeof filtro)}>
          {opciones.map((o) => (
            <option key={o} value={o}>
              {o === 'todas' ? 'Todos los estados' : o.charAt(0).toUpperCase() + o.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {reservas.length === 0 && (
          <div className="tarjeta p-8 text-center text-sm text-gray-500">No se encontraron reservas.</div>
        )}
        {reservas.map((r) => {
          const cliente = datos.usuarios.find((u) => u.id === r.usuarioId);
          const cancha = datos.canchas.find((c) => c.id === r.canchaId);
          const pago = datos.pagos.find((p) => p.referenciaId === r.id && p.tipo === 'reserva');
          return (
            <div key={r.id} className="tarjeta p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-semibold text-gray-900">
                    <span className="rounded-lg bg-gol-50 px-2 py-0.5 text-xs font-bold text-gol-700 ring-1 ring-gol-200">
                      {r.codigo}
                    </span>
                    {cancha?.nombre}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {cliente ? `${cliente.nombre} ${cliente.apellidos}` : 'Cliente eliminado'} · {cliente?.telefono}
                    </span>
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" />
                      {formatearFecha(r.fecha)} · {r.hora}
                    </span>
                    <span>{formatearPrecio(r.precio)}</span>
                  </p>
                </div>
                <EtiquetaEstado estado={r.estado} />
              </div>

              {/* Pago relacionado */}
              {pago && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gray-50 px-3 py-2 text-xs ring-1 ring-gray-200">
                  <span className="text-gray-600">
                    Pago: {pago.metodo === 'qr' ? 'Código QR' : 'Transferencia'} · Ref {pago.referencia}
                    {pago.comprobante ? ` · Comprobante: ${pago.comprobante}` : ''}
                  </span>
                  <EtiquetaEstado estado={pago.estado} />
                </div>
              )}

              {/* Acciones */}
              <div className="mt-3 flex flex-wrap gap-2">
                {r.estado !== 'confirmada' && (
                  <button
                    onClick={() => {
                      cambiarEstadoReserva(r.id, 'confirmada');
                      avisar(`Reserva ${r.codigo} confirmada.`);
                    }}
                    className="btn-primario px-3 py-1.5 text-xs"
                  >
                    Confirmar
                  </button>
                )}
                {r.estado !== 'rechazada' && r.estado !== 'cancelada' && (
                  <button
                    onClick={() => setCancelarResultado(r.id)}
                    className="btn-peligro px-3 py-1.5 text-xs"
                  >
                    Rechazar
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmación de rechazo */}
      {cancelarId && (
        <ModalConfirmacion
          titulo="Rechazar reserva"
          mensaje="La reserva quedará marcada como rechazada y el horario se liberará."
          textoConfirmar="Rechazar"
          peligro
          onConfirmar={() => {
            cambiarEstadoReserva(cancelarId, 'rechazada');
            avisar('Reserva rechazada.', 'error');
            setCancelarResultado(null);
          }}
          onCancelar={() => setCancelarResultado(null)}
        />
      )}
    </div>
  );
}
