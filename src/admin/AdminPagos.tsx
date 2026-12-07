import { FileText, Download } from 'lucide-react';
import { usarApp } from '@/contexto/AppContexto';
import { EtiquetaEstado } from '@/components/EtiquetaEstado';
import { usarAvisos } from '@/components/Avisos';
import { formatearPrecio } from '@/lib/almacenamiento';

/** Gestión de pagos: revisar comprobantes, aprobar o rechazar */
export function AdminPagos() {
  const { datos, cambiarEstadoPago } = usarApp();
  const avisar = usarAvisos();

  const pagos = [...datos.pagos].sort((a, b) => b.fecha.localeCompare(a.fecha));

  const nombreCliente = (id: string) => {
    const u = datos.usuarios.find((x) => x.id === id);
    return u ? `${u.nombre} ${u.apellidos}` : 'Cliente';
  };

  return (
    <div className="animate-aparecer">
      <h2 className="mb-1 font-display text-2xl font-bold text-gray-900">Gestión de pagos</h2>
      <p className="mb-6 text-sm text-gray-500">
        Revisa los comprobantes y aprueba o rechaza los pagos.
      </p>

      <div className="space-y-3">
        {pagos.length === 0 && (
          <div className="tarjeta p-8 text-center text-sm text-gray-500">No hay pagos registrados.</div>
        )}
        {pagos.map((p) => {
          // Información del elemento pagado: reserva o venta de tienda
          const reserva = p.tipo === 'reserva' ? datos.reservas.find((r) => r.id === p.referenciaId) : null;
          const venta = p.tipo === 'tienda' ? datos.ventas.find((v) => v.id === p.referenciaId) : null;
          return (
            <div key={p.id} className="tarjeta p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900">
                    {formatearPrecio(p.monto)} · {p.metodo === 'qr' ? 'Código QR' : 'Transferencia'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {p.tipo === 'reserva'
                      ? `Reserva ${reserva?.codigo ?? '—'}`
                      : `Compra de ${venta?.items.length ?? 0} producto(s)`}{' '}
                    · {nombreCliente(p.usuarioId)}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    Ref: {p.referencia} · {new Date(p.fecha).toLocaleString('es')}
                  </p>
                </div>
                <EtiquetaEstado estado={p.estado} />
              </div>

              {/* Detalles de la transferencia o QR */}
              {p.metodo === 'transferencia' && (
                <div className="mt-3 grid gap-x-6 gap-y-1 rounded-xl bg-gray-50 p-3 text-xs text-gray-600 ring-1 ring-gray-200 sm:grid-cols-2">
                  <span>Banco: <strong>{p.banco}</strong></span>
                  <span>Titular: <strong>{p.titular}</strong></span>
                  <span>Cuenta: <strong>{p.cuenta}</strong></span>
                  {p.comprobante && (
                    <span className="flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" /> Comprobante: <strong>{p.comprobante}</strong>
                    </span>
                  )}
                </div>
              )}

              {/* Detalle de los ítems de la venta */}
              {venta && (
                <div className="mt-3 rounded-xl bg-gray-50 p-3 text-xs text-gray-600 ring-1 ring-gray-200">
                  {venta.items.map((i) => (
                    <p key={i.productoId}>
                      {i.cantidad} × {i.nombre} ({formatearPrecio(i.precio * i.cantidad)})
                    </p>
                  ))}
                </div>
              )}

              {/* Acciones según el estado */}
              {p.estado === 'pendiente' && (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => {
                      cambiarEstadoPago(p.id, 'aprobado');
                      avisar('Pago aprobado.');
                    }}
                    className="btn-primario px-3 py-1.5 text-xs"
                  >
                    Aprobar
                  </button>
                  <button
                    onClick={() => {
                      cambiarEstadoPago(p.id, 'rechazado');
                      avisar('Pago rechazado.', 'error');
                    }}
                    className="btn-peligro px-3 py-1.5 text-xs"
                  >
                    Rechazar
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Nota sobre los comprobantes de demostración */}
      <p className="mt-6 flex items-center gap-2 text-xs text-gray-400">
        <Download className="h-3.5 w-3.5" />
        Los comprobantes son simulados; en producción se guardarían en un almacenamiento seguro.
      </p>
    </div>
  );
}
