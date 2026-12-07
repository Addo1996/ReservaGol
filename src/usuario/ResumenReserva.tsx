import { CalendarDays, Clock, MapPin, DollarSign, User, ArrowLeft } from 'lucide-react';
import type { Cancha } from '@/types';
import { formatearFecha, formatearPrecio } from '@/lib/almacenamiento';
import { usarApp } from '@/contexto/AppContexto';

interface Props {
  cancha: Cancha;
  fecha: string;
  hora: string;
  onVolver: () => void;
  onConfirmar: () => void;
}

/** Resumen de la reserva antes de confirmar y pasar al pago */
export function ResumenReserva({ cancha, fecha, hora, onVolver, onConfirmar }: Props) {
  const { usuarioActual, siguienteCodigoReserva } = usarApp();

  const filas = [
    { icono: <User className="h-4 w-4" />, etiqueta: 'Cliente', valor: usuarioActual ? `${usuarioActual.nombre} ${usuarioActual.apellidos}` : '' },
    { icono: <MapPin className="h-4 w-4" />, etiqueta: 'Cancha', valor: `${cancha.nombre} (${cancha.tipo})` },
    { icono: <CalendarDays className="h-4 w-4" />, etiqueta: 'Fecha', valor: formatearFecha(fecha) },
    { icono: <Clock className="h-4 w-4" />, etiqueta: 'Hora', valor: hora },
    { icono: <DollarSign className="h-4 w-4" />, etiqueta: 'Precio', valor: formatearPrecio(cancha.precioHora) },
  ];

  return (
    <div className="mx-auto max-w-md animate-aparecer">
      <button onClick={onVolver} className="mb-4 flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-700">
        <ArrowLeft className="h-4 w-4" /> Volver a seleccionar
      </button>
      <div className="tarjeta overflow-hidden">
        <div className="bg-gradient-to-r from-gol-600 to-gol-800 p-5 text-white">
          <p className="text-xs uppercase tracking-widest text-white/70">Resumen de la reserva</p>
          <p className="font-display text-xl font-bold">Reserva {siguienteCodigoReserva}</p>
        </div>
        <div className="space-y-3 p-5">
          {filas.map((f) => (
            <div key={f.etiqueta} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2 text-gray-500">
                <span className="text-gol-600">{f.icono}</span>
                {f.etiqueta}
              </span>
              <span className="text-right font-semibold text-gray-900">{f.valor}</span>
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
            <span className="text-gray-500">Estado</span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
              Pendiente de pago
            </span>
          </div>
        </div>
        <div className="border-t border-gray-100 p-5">
          <button onClick={onConfirmar} className="btn-primario w-full py-3">
            Confirmar y pagar {formatearPrecio(cancha.precioHora)}
          </button>
          <p className="mt-2 text-center text-xs text-gray-400">
            Podrás elegir el método de pago en el siguiente paso.
          </p>
        </div>
      </div>
    </div>
  );
}
