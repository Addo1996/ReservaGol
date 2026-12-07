import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { usarApp } from '@/contexto/AppContexto';
import { EtiquetaEstado } from '@/components/EtiquetaEstado';
import { usarAvisos } from '@/components/Avisos';
import type { Cancha } from '@/types';

/** Gestión de horarios: crear, activar/desactivar y eliminar franjas por cancha */
export function AdminHorarios() {
  const { datos, crearHorario, alternarDisponibilidadHorario, eliminarHorario } = usarApp();
  const avisar = usarAvisos();
  const [canchaId, setCanchaId] = useState(datos.canchas[0]?.id ?? '');
  const [nuevaHora, setNuevaHora] = useState('');

  const cancha: Cancha | undefined = datos.canchas.find((c) => c.id === canchaId);
  const horarios = datos.horarios
    .filter((h) => h.canchaId === canchaId)
    .sort((a, b) => a.hora.localeCompare(b.hora));

  /** Cuenta cuántas reservas activas tiene cada franja (para mostrar ocupación) */
  const reservasPorHora = (hora: string) =>
    datos.reservas.filter(
      (r) => r.canchaId === canchaId && r.hora === hora && (r.estado === 'confirmada' || r.estado === 'pendiente'),
    ).length;

  const alCrear = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaHora) return avisar('Selecciona una hora válida.', 'error');
    const r = crearHorario(canchaId, nuevaHora);
    avisar(r.mensaje, r.ok ? 'exito' : 'error');
    if (r.ok) setNuevaHora('');
  };

  return (
    <div className="animate-aparecer">
      <h2 className="mb-1 font-display text-2xl font-bold text-gray-900">Gestión de horarios</h2>
      <p className="mb-6 text-sm text-gray-500">
        Crea franjas horarias y márcalas como disponibles o no disponibles.
      </p>

      {/* Selección de cancha */}
      <div className="mb-5 flex flex-wrap gap-2">
        {datos.canchas.map((c) => (
          <button
            key={c.id}
            onClick={() => setCanchaId(c.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              canchaId === c.id
                ? 'bg-gol-600 text-white shadow'
                : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
            }`}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      {/* Crear nuevo horario */}
      <form onSubmit={alCrear} className="tarjeta mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="etiqueta">Nueva franja horaria para {cancha?.nombre}</label>
          <input type="time" className="campo" value={nuevaHora} onChange={(e) => setNuevaHora(e.target.value)} />
        </div>
        <button type="submit" className="btn-primario">
          <Plus className="h-4 w-4" /> Crear horario
        </button>
      </form>

      {/* Lista de horarios */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {horarios.map((h) => {
          const ocupaciones = reservasPorHora(h.hora);
          return (
            <div key={h.id} className="tarjeta flex items-center justify-between gap-3 p-4">
              <div>
                <p className="font-display text-lg font-bold text-gray-900">{h.hora}</p>
                <p className="text-xs text-gray-500">
                  {ocupaciones > 0 ? `${ocupaciones} reserva(s) activa(s)` : 'Sin reservas activas'}
                </p>
                <div className="mt-1.5">
                  <EtiquetaEstado estado={h.disponible ? 'disponible' : 'no disponible'} />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => alternarDisponibilidadHorario(h.id)}
                  className={h.disponible ? 'btn-secundario px-3 py-1.5 text-xs' : 'btn-primario px-3 py-1.5 text-xs'}
                >
                  {h.disponible ? 'Deshabilitar' : 'Habilitar'}
                </button>
                {ocupaciones === 0 && (
                  <button
                    onClick={() => {
                      eliminarHorario(h.id);
                      avisar('Horario eliminado.');
                    }}
                    className="mx-auto rounded-lg p-1.5 text-red-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
