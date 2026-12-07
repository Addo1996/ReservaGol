import { Activity } from 'lucide-react';

/** Logotipo provisional de ReservaGol: icono + texto (sin imágenes) */
export function Logo({ oscuro = false, compacto = false }: { oscuro?: boolean; compacto?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-gol-500 to-gol-700 shadow-md">
        <Activity className="h-5 w-5 text-white" strokeWidth={2.5} />
      </div>
      {!compacto && (
        <span
          className={`font-display text-xl font-extrabold tracking-tight ${
            oscuro ? 'text-white' : 'text-gray-900'
          }`}
        >
          Reserva<span className="text-gol-500">Gol</span>
        </span>
      )}
    </div>
  );
}
