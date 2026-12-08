
import { useState } from 'react';

import { ProveedorApp, usarApp } from '@/contexto/AppContexto';
import { ProveedorAvisos } from '@/components/Avisos';
import { ProveedorRutas, useNavigate, RUTA } from '@/navegacion';

import { PantallaAuth } from '@/auth/PantallaAuth';

import { DisenoAdmin, type SeccionAdmin } from '@/admin/DisenoAdmin';
import { PanelAdmin } from '@/admin/PanelAdmin';
import { AdminReservas } from '@/admin/AdminReservas';
import { AdminHorarios } from '@/admin/AdminHorarios';
import { AdminProductos } from '@/admin/AdminProductos';
import { AdminInventario } from '@/admin/AdminInventario';
import { AdminPagos } from '@/admin/AdminPagos';

import { PaginaInicio } from '@/usuario/PaginaInicio';
import { PaginaReservas } from '@/usuario/PaginaReservas';
import { PaginaTienda } from '@/usuario/PaginaTienda';
import { PaginaNotificaciones } from '@/usuario/PaginaNotificaciones';
import { PaginaPerfil } from '@/usuario/PaginaPerfil';
import { PaginaPagos } from '@/usuario/PaginaPagos';
import { NavegacionInferior } from '@/usuario/DisenoUsuario';

// Componente que controla las pantallas según el usuario
function Aplicacion() {
  const { usuarioActual } = usarApp();
  const { rutaActual } = useNavigate();

  const [seccionAdmin, setSeccionAdmin] =
    useState<SeccionAdmin>('dashboard');

  // Si no hay una sesión iniciada, mostramos el acceso
  if (!usuarioActual) {
    return <PantallaAuth />;
  }

  // Mostramos el panel administrativo
  if (usuarioActual.rol === 'admin') {
    let contenido;

    switch (seccionAdmin) {
      case 'reservas':
        contenido = <AdminReservas />;
        break;
      case 'horarios':
        contenido = <AdminHorarios />;
        break;
      case 'productos':
        contenido = <AdminProductos />;
        break;
      case 'inventario':
        contenido = <AdminInventario />;
        break;
      case 'pagos':
        contenido = <AdminPagos />;
        break;
      default:
        contenido = (
          <PanelAdmin onIrA={setSeccionAdmin} />
        );
    }

    return (
      <DisenoAdmin
        seccion={seccionAdmin}
        onCambiar={setSeccionAdmin}
      >
        {contenido}
      </DisenoAdmin>
    );
  }

  // Mostramos las pantallas del cliente
  let contenidoUsuario;

  switch (rutaActual) {
    case RUTA.reservas:
      contenidoUsuario = <PaginaReservas />;
      break;
    case RUTA.tienda:
      contenidoUsuario = <PaginaTienda />;
      break;
    case RUTA.notificaciones:
      contenidoUsuario = <PaginaNotificaciones />;
      break;
    case RUTA.perfil:
      contenidoUsuario = <PaginaPerfil />;
      break;
    case 'pagos':
      contenidoUsuario = <PaginaPagos />;
      break;
    default:
      contenidoUsuario = <PaginaInicio />;
  }

  return (
    <>
      {contenidoUsuario}
      <NavegacionInferior />
    </>
  );
}

// Componente principal de ReservaGol
function App() {
  return (
    <ProveedorApp>
      <ProveedorAvisos>
        <ProveedorRutas>
          <Aplicacion />
        </ProveedorRutas>
      </ProveedorAvisos>
    </ProveedorApp>
  );
}

export default App;
