import { AlertTriangle, Package, TrendingDown } from 'lucide-react';
import { usarApp } from '@/contexto/AppContexto';
import { EtiquetaEstado } from '@/components/EtiquetaEstado';
import { usarAvisos } from '@/components/Avisos';
import { formatearPrecio } from '@/lib/almacenamiento';

/** Control de inventario: stock actual, alertas y descuento manual */
export function AdminInventario() {
  const { datos, descontarStock } = usarApp();
  const avisar = usarAvisos();

  const umbral = 10;
  const bajos = datos.productos.filter((p) => p.stock <= umbral);
  const valorInventario = datos.productos.reduce((s, p) => s + p.precio * p.stock, 0);

  const alDescontar = (id: string, nombre: string) => {
    // Descuenta 1 unidad (por ejemplo, por venta directa en la cancha)
    const ok = descontarStock(id, 1);
    if (ok) avisar(`1 unidad de "${nombre}" descontada.`);
    else avisar('No hay stock suficiente para descontar.', 'error');
  };

  return (
    <div className="animate-aparecer">
      <h2 className="mb-1 font-display text-2xl font-bold text-gray-900">Control de inventario</h2>
      <p className="mb-6 text-sm text-gray-500">
        Cantidades existentes, alertas de stock bajo y descuento de productos vendidos.
      </p>

      {/* Resumen del inventario */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <div className="tarjeta flex items-center gap-3 p-4">
          <Package className="h-8 w-8 text-sky-600" />
          <div>
            <p className="font-display text-xl font-bold text-gray-900">{datos.productos.length}</p>
            <p className="text-xs text-gray-500">Productos registrados</p>
          </div>
        </div>
        <div className="tarjeta flex items-center gap-3 p-4">
          <AlertTriangle className="h-8 w-8 text-amber-500" />
          <div>
            <p className="font-display text-xl font-bold text-gray-900">{bajos.length}</p>
            <p className="text-xs text-gray-500">Con stock bajo (≤ {umbral})</p>
          </div>
        </div>
        <div className="tarjeta flex items-center gap-3 p-4">
          <TrendingDown className="h-8 w-8 text-gol-600" />
          <div>
            <p className="font-display text-xl font-bold text-gray-900">{formatearPrecio(valorInventario)}</p>
            <p className="text-xs text-gray-500">Valor del inventario</p>
          </div>
        </div>
      </div>

      {/* Alertas de stock bajo */}
      {bajos.length > 0 && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-800">
            <AlertTriangle className="h-4 w-4" /> Productos que necesitan reposición
          </p>
          <div className="flex flex-wrap gap-2">
            {bajos.map((p) => (
              <span key={p.id} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                {p.nombre}: {p.stock} un.
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Tabla de inventario */}
      <div className="tarjeta divide-y divide-gray-100">
        {datos.productos.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-gray-900">{p.nombre}</p>
              <p className="text-xs text-gray-500">
                {p.categoria} · {formatearPrecio(p.precio)} c/u
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className={`font-display text-lg font-bold ${p.stock === 0 ? 'text-red-500' : p.stock <= umbral ? 'text-amber-600' : 'text-gol-700'}`}>
                  {p.stock}
                </p>
                <p className="text-[10px] uppercase tracking-wide text-gray-400">unidades</p>
              </div>
              <EtiquetaEstado
                estado={p.stock === 0 ? 'rechazado' : p.stock <= umbral ? 'pendiente' : 'disponible'}
                texto={p.stock === 0 ? 'Agotado' : p.stock <= umbral ? 'Stock bajo' : 'Suficiente'}
              />
              <button
                disabled={p.stock === 0}
                onClick={() => alDescontar(p.id, p.nombre)}
                className="btn-secundario px-3 py-1.5 text-xs disabled:opacity-40"
              >
                Descontar 1
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
