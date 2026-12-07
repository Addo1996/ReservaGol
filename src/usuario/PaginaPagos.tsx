import { useState } from 'react';
import {
  Landmark,
  QrCode,
  Upload,
  ArrowLeft,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { EncabezadoUsuario, ContenidoUsuario } from '@/usuario/DisenoUsuario';
import { usarApp } from '@/contexto/AppContexto';
import { usarAvisos } from '@/components/Avisos';
import { EtiquetaEstado } from '@/components/EtiquetaEstado';
import { formatearPrecio } from '@/lib/almacenamiento';
import type { MetodoPago, Pago } from '@/types';

// ============================================================
// Módulo de pagos simulados: transferencia o código QR
// ============================================================

/** Datos bancarios de demostración (editables en el código) */
const DATOS_BANCARIOS = {
  banco: 'Banco del Pacífico',
  titular: 'ReservaGol S.A.S.',
  cuenta: '220 445 9871',
  tipo: 'Cuenta corriente',
};

export function PaginaPagos() {
  const { checkout, cancelarCheckout, registrarPago, datos, usuarioActual } = usarApp();
  const avisar = usarAvisos();

  const [metodo, setMetodo] = useState<MetodoPago>('transferencia');
  const [referencia, setReferencia] = useState('');
  const [comprobante, setComprobante] = useState<string | null>(null);

  const misPagos = datos.pagos
    .filter((p) => p.usuarioId === usuarioActual?.id)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  if (!checkout) {
    // Sin proceso de pago activo: mostrar el historial de pagos
    return (
      <>
        <EncabezadoUsuario titulo="Mis pagos" />
        <ContenidoUsuario>
          <HistorialPagos pagos={misPagos} />
        </ContenidoUsuario>
      </>
    );
  }

  const alAdjuntar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (archivo) setComprobante(archivo.name);
  };

  const alPagar = () => {
    const r = registrarPago({
      tipo: checkout.tipo,
      referenciaId: checkout.referenciaId,
      metodo,
      monto: checkout.monto,
      referencia: referencia.trim(),
      banco: metodo === 'transferencia' ? DATOS_BANCARIOS.banco : undefined,
      titular: usuarioActual ? `${usuarioActual.nombre} ${usuarioActual.apellidos}` : undefined,
      cuenta: metodo === 'transferencia' ? DATOS_BANCARIOS.cuenta : undefined,
      comprobante: comprobante ?? undefined,
    });
    avisar(r.mensaje, r.ok ? 'exito' : 'error');
  };

  return (
    <>
      <EncabezadoUsuario titulo="Pago" />
      <ContenidoUsuario>
        <div className="mx-auto max-w-md space-y-5 animate-aparecer">
          <button
            onClick={cancelarCheckout}
            className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="h-4 w-4" /> Cancelar y volver
          </button>

          {/* Resumen del monto a pagar */}
          <div className="tarjeta bg-gradient-to-r from-gol-600 to-gol-800 p-5 text-white">
            <p className="text-xs uppercase tracking-widest text-white/70">
              {checkout.tipo === 'reserva' ? 'Pago de reserva' : 'Pago de tienda'}
            </p>
            <p className="font-display text-3xl font-bold">{formatearPrecio(checkout.monto)}</p>
            <p className="mt-1 text-sm text-white/80">{checkout.descripcion}</p>
          </div>

          {/* Selección del método */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setMetodo('transferencia')}
              className={`tarjeta flex flex-col items-center gap-2 p-4 transition ${
                metodo === 'transferencia' ? 'ring-2 ring-gol-500' : 'hover:shadow-md'
              }`}
            >
              <Landmark className={`h-7 w-7 ${metodo === 'transferencia' ? 'text-gol-600' : 'text-gray-400'}`} />
              <span className="text-sm font-semibold text-gray-800">Transferencia</span>
            </button>
            <button
              onClick={() => setMetodo('qr')}
              className={`tarjeta flex flex-col items-center gap-2 p-4 transition ${
                metodo === 'qr' ? 'ring-2 ring-gol-500' : 'hover:shadow-md'
              }`}
            >
              <QrCode className={`h-7 w-7 ${metodo === 'qr' ? 'text-gol-600' : 'text-gray-400'}`} />
              <span className="text-sm font-semibold text-gray-800">Código QR</span>
            </button>
          </div>

          {/* Datos según el método elegido */}
          {metodo === 'transferencia' ? (
            <div className="tarjeta space-y-2 p-5 text-sm">
              <p className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                <Landmark className="h-4 w-4 text-gol-600" /> Datos para la transferencia
              </p>
              {[
                ['Banco', DATOS_BANCARIOS.banco],
                ['Titular', DATOS_BANCARIOS.titular],
                ['Número de cuenta', DATOS_BANCARIOS.cuenta],
                ['Tipo', DATOS_BANCARIOS.tipo],
                ['Valor a pagar', formatearPrecio(checkout.monto)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <span className="text-gray-500">{k}</span>
                  <span className="text-right font-semibold text-gray-900">{v}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="tarjeta flex flex-col items-center gap-3 p-6">
              <p className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                <QrCode className="h-4 w-4 text-gol-600" /> Escanea el código de pago
              </p>
              {/* Espacio reservado para el código QR real */}
              <div className="flex h-44 w-44 items-center justify-center rounded-2xl border-2 border-dashed border-gol-300 bg-gol-50">
                <QrCode className="h-20 w-20 text-gol-400" />
              </div>
              <p className="text-center text-xs text-gray-400">
                Espacio reservado para el código QR de pago (se habilitará con el QR real).
              </p>
            </div>
          )}

          {/* Referencia y comprobante */}
          <div className="tarjeta space-y-4 p-5">
            <div>
              <label className="etiqueta">Referencia de la transacción</label>
              <input
                className="campo"
                placeholder="Ej: TRF-998123"
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
              />
            </div>
            <div>
              <label className="etiqueta">Comprobante (opcional)</label>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-gray-300 p-4 transition hover:border-gol-400 hover:bg-gol-50">
                <Upload className="h-5 w-5 text-gray-400" />
                <span className="flex-1 truncate text-sm text-gray-500">
                  {comprobante ?? 'Adjuntar comprobante de la transferencia'}
                </span>
                <input type="file" className="hidden" onChange={alAdjuntar} />
              </label>
            </div>
            <button onClick={alPagar} className="btn-primario w-full py-3">
              <ShieldCheck className="h-5 w-5" />
              Registrar pago de {formatearPrecio(checkout.monto)}
            </button>
            <p className="text-center text-xs text-gray-400">
              El administrador revisará y aprobará tu comprobante.
            </p>
          </div>
        </div>
      </ContenidoUsuario>
    </>
  );
}

/** Historial de pagos del usuario con su estado */
function HistorialPagos({ pagos }: { pagos: Pago[] }) {
  const { datos } = usarApp();
  return (
    <div className="space-y-4 animate-aparecer">
      <div className="tarjeta flex items-center gap-3 border-l-4 border-gol-500 p-4">
        <FileText className="h-5 w-5 shrink-0 text-gol-600" />
        <p className="text-sm text-gray-600">
          Aquí verás el estado de tus pagos. Los pagos simulados los revisa el administrador.
        </p>
      </div>
      {pagos.length === 0 ? (
        <div className="tarjeta p-8 text-center text-sm text-gray-500">
          Todavía no has realizado pagos.
        </div>
      ) : (
        <div className="space-y-2">
          {pagos.map((p) => (
            <div key={p.id} className="tarjeta flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900">
                  {formatearPrecio(p.monto)} ·{' '}
                  {p.tipo === 'reserva' ? 'Reserva' : 'Compra de tienda'}
                </p>
                <p className="text-xs text-gray-500">
                  {p.metodo === 'transferencia' ? 'Transferencia' : 'Código QR'} · Ref: {p.referencia}
                </p>
              </div>
              <EtiquetaEstado estado={p.estado} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
