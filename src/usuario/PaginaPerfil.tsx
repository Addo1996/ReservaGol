import { User, Phone, Mail, ShieldCheck, LogOut } from 'lucide-react';
import { EncabezadoUsuario, ContenidoUsuario } from '@/usuario/DisenoUsuario';
import { usarApp } from '@/contexto/AppContexto';
import { EtiquetaEstado } from '@/components/EtiquetaEstado';

/** Perfil del usuario con sus datos y accesos */
export function PaginaPerfil() {
  const { usuarioActual, cerrarSesion, datos } = usarApp();
  if (!usuarioActual) return null;

  const misReservas = datos.reservas.filter((r) => r.usuarioId === usuarioActual.id);
  const confirmadas = misReservas.filter((r) => r.estado === 'confirmada').length;

  return (
    <>
      <EncabezadoUsuario titulo="Mi perfil" />
      <ContenidoUsuario>
        <div className="mx-auto max-w-md space-y-5">
          {/* Tarjeta de perfil */}
          <div className="tarjeta overflow-hidden animate-aparecer">
            <div className="h-20 bg-gradient-to-r from-gol-600 to-gol-800" />
            <div className="-mt-10 px-5 pb-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow ring-1 ring-gray-200">
                <span className="font-display text-2xl font-bold text-gol-700">
                  {usuarioActual.nombre.charAt(0)}
                  {usuarioActual.apellidos.charAt(0)}
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-bold text-gray-900">
                {usuarioActual.nombre} {usuarioActual.apellidos}
              </h2>
              <EtiquetaEstado
                estado={usuarioActual.rol === 'admin' ? 'aprobado' : 'confirmada'}
                texto={usuarioActual.rol === 'admin' ? 'Administrador' : 'Cliente'}
              />
              <div className="mt-4 space-y-2 text-sm">
                <p className="flex items-center gap-2 text-gray-600">
                  <Mail className="h-4 w-4 text-gray-400" /> {usuarioActual.correo}
                </p>
                <p className="flex items-center gap-2 text-gray-600">
                  <Phone className="h-4 w-4 text-gray-400" /> {usuarioActual.telefono}
                </p>
              </div>
            </div>
          </div>

          {/* Estadísticas simples */}
          <div className="grid grid-cols-2 gap-3">
            <div className="tarjeta p-4 text-center">
              <p className="font-display text-2xl font-bold text-gol-700">{misReservas.length}</p>
              <p className="text-xs text-gray-500">Reservas totales</p>
            </div>
            <div className="tarjeta p-4 text-center">
              <p className="font-display text-2xl font-bold text-gol-700">{confirmadas}</p>
              <p className="text-xs text-gray-500">Reservas confirmadas</p>
            </div>
          </div>

          <button onClick={cerrarSesion} className="btn-peligro w-full py-3">
            <LogOut className="h-5 w-5" /> Cerrar sesión
          </button>
        </div>
      </ContenidoUsuario>
    </>
  );
}
