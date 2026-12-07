// Etiquetas visuales reutilizables para estados de reservas, pagos y stock

const COLORES: Record<string, string> = {
  pendiente: 'bg-amber-100 text-amber-800 ring-amber-200',
  confirmada: 'bg-gol-100 text-gol-800 ring-gol-200',
  aprobado: 'bg-gol-100 text-gol-800 ring-gol-200',
  rechazada: 'bg-red-100 text-red-700 ring-red-200',
  rechazado: 'bg-red-100 text-red-700 ring-red-200',
  cancelada: 'bg-gray-200 text-gray-600 ring-gray-300',
  disponible: 'bg-gol-100 text-gol-800 ring-gol-200',
  'no disponible': 'bg-gray-200 text-gray-500 ring-gray-300',
  reservado: 'bg-red-100 text-red-700 ring-red-200',
};

export function EtiquetaEstado({ estado, texto }: { estado: string; texto?: string }) {
  const clase = COLORES[estado.toLowerCase()] ?? 'bg-gray-100 text-gray-600 ring-gray-200';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ${clase}`}
    >
      {texto ?? estado}
    </span>
  );
}
