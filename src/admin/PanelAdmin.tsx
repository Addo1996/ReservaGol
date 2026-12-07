import {
  CalendarDays,
  Clock,
  CheckCircle2,
  Package,
  AlertTriangle,
  DollarSign,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { usarApp } from '@/contexto/AppContexto';
import { EtiquetaEstado } from '@/components/EtiquetaEstado';
import { formatearPrecio, formatearFecha } from '@/lib/almacenamiento';
import type { SeccionAdmin } from '@/admin/DisenoAdmin';

/** Tarjeta estadística del dashboard */
function Tarjeta({ icono, etiqueta, valor, color }: { icono: ReactNode; etiqueta: string; valor: string | number; color: string }) {
  return (
    <div className="tarjeta flex items-center gap-4 p-5">
      <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>{icono}</span>
      <div>
        <p className="font-display text-2xl font-bold text-gray-900">{valor}</p>
        <p className="text-xs text-gray-500">{etiqueta}</p>
      </div>
    </div>
  );
}

/** Dashboard administrativo con métricas generales */
export function PanelAdmin({ onIrA }: { onIrA: (s: SeccionAdmin) => void }) {
  const { datos } = usarApp();

  const pendientes = datos.reservas.filter((r) => r.estado === 'pendiente').length;
  const confirmadas = datos.reservas.filter((r) => r.estado === 'confirmada').length;
  const stockBajo = datos.productos.filter((p) => p.stock > 0 && p.stock <= 10).length;
  const productosActivos = datos.productos.filter((p) => p.stock > 0).length;
  const ventasAprobadas = datos.pagos.filter((p) => p.estado === 'aprobado');
  const totalVentas = ventasAprobadas.reduce((s, p) => s + p.monto, 0);
  const pagosPendientes = datos.pagos.filter((p) => p.estado === 'pendiente');

  const ultimasReservas = [...datos.reservas]
    .sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora))
    .slice(0, 5);

  return (
    <div className="animate-aparecer">
      <h2 className="mb-1 font-display text-2xl font-bold text-gray-900">Dashboard</h2>
      <p className="mb-6 text-sm text-gray-500">Resumen general del negocio.</p>

      {/* Tarjetas estadísticas */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Tarjeta
          icono={<CalendarDays className="h-6 w-6 text-gol-700" />}
          etiqueta="Total de reservas"
          valor={datos.reservas.length}
          color="bg-gol-100"
        />
        <Tarjeta
          icono={<Clock className="h-6 w-6 text-amber-600" />}
          etiqueta="Reservas pendientes"
          valor={pendientes}
          color="bg-amber-100"
        />
        <Tarjeta
          icono={<CheckCircle2 className="h-6 w-6 text-gol-700" />}
          etiqueta="Reservas confirmadas"
          valor={confirmadas}
          color="bg-gol-100"
        />
        <Tarjeta
          icono={<Package className="h-6 w-6 text-sky-600" />}
          etiqueta="Productos disponibles"
          valor={productosActivos}
          color="bg-sky-100"
        />
        <Tarjeta
          icono={<AlertTriangle className="h-6 w-6 text-red-500" />}
          etiqueta="Productos con stock bajo"
          valor={stockBajo}
          color="bg-red-100"
        />
        <Tarjeta
          icono={<DollarSign className="h-6 w-6 text-gol-700" />}
          etiqueta="Ventas totales (aprobadas)"
          valor={formatearPrecio(totalVentas)}
          color="bg-gol-100"
        />
      </div>

      {/* Pagos pendientes de revisión */}
      {pagosPendientes.length > 0 && (
        <section className="mt-8">
          <h3 className="mb-3 font-display text-lg font-bold text-gray-900">
            Pagos por revisar ({pagosPendientes.length})
          </h3>
          <div className="space-y-2">
            {pagosPendientes.slice(0, 3).map((p) => (
              <div key={p.id} className="tarjeta flex items-center justify-between gap-3 border-l-4 border-amber-400 p-4">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {formatearPrecio(p.monto)} · {p.metodo === 'qr' ? 'QR' : 'Transferencia'}
                  </p>
                  <p className="text-xs text-gray-500">Ref: {p.referencia}</p>
                </div>
                <button onClick={() => onIrA('pagos')} className="btn-secundario text-xs">
                  Revisar
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Últimas reservas */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-gray-900">Últimas reservas</h3>
          <button onClick={() => onIrA('reservas')} className="text-sm font-medium text-gol-600 hover:underline">
            Ver todas
          </button>
        </div>
        <div className="tarjeta divide-y divide-gray-100">
          {ultimasReservas.map((r) => {
            const cliente = datos.usuarios.find((u) => u.id === r.usuarioId);
            const cancha = datos.canchas.find((c) => c.id === r.canchaId);
            return (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-3.5">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {r.codigo} · {cliente?.nombre} {cliente?.apellidos}
                  </p>
                  <p className="text-xs text-gray-500">
                    {cancha?.nombre} · {formatearFecha(r.fecha)} {r.hora}
                  </p>
                </div>
                <EtiquetaEstado estado={r.estado} />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
