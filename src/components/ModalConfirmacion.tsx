import { AlertTriangle } from 'lucide-react';

interface Props {
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  onConfirmar: () => void;
  onCancelar: () => void;
  peligro?: boolean;
}

/** Modal de confirmación para acciones importantes (eliminar, rechazar, etc.) */
export function ModalConfirmacion({
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  onConfirmar,
  onCancelar,
  peligro = false,
}: Props) {
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4 animate-aparecer"
      onClick={onCancelar}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl animate-deslizar-arriba"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
            peligro ? 'bg-red-100 text-red-600' : 'bg-gol-100 text-gol-700'
          }`}
        >
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h3 className="mb-1 text-center font-display text-lg font-bold text-gray-900">{titulo}</h3>
        <p className="mb-5 text-center text-sm text-gray-500">{mensaje}</p>
        <div className="flex gap-3">
          <button className="btn-secundario flex-1" onClick={onCancelar}>
            Cancelar
          </button>
          <button className={`${peligro ? 'btn-peligro' : 'btn-primario'} flex-1`} onClick={onConfirmar}>
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
