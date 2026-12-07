import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  CarritoItem,
  Cancha,
  Checkout,
  Datos,
  Horario,
  Notificacion,
  Pago,
  Producto,
  Reserva,
  Usuario,
  Venta,
} from '@/types';
import { DATOS_INICIALES } from '@/data/datosIniciales';
import {
  cargarCarrito,
  cargarDatos,
  guardarCarrito,
  guardarDatos,
  guardarSesion,
  leerSesion,
} from '@/lib/almacenamiento';

// ============================================================
// Contexto global del prototipo: usuarios, reservas, tienda,
// pagos, inventario y notificaciones, sincronizados con LocalStorage.
// ============================================================

interface ContextoApp {
  datos: Datos;
  usuarioActual: Usuario | null;
  carrito: CarritoItem[];
  checkout: Checkout | null;

  // Autenticación
  iniciarSesion: (correo: string, password: string) => { ok: boolean; mensaje: string };
  registrarUsuario: (
    nombre: string,
    apellidos: string,
    correo: string,
    telefono: string,
    password: string,
  ) => { ok: boolean; mensaje: string };
  recuperarPassword: (correo: string) => { ok: boolean; mensaje: string };
  cerrarSesion: () => void;

  // Reservas
  reservar: (canchaId: string, fecha: string, hora: string) => { ok: boolean; mensaje: string; reserva?: Reserva };
  cambiarEstadoReserva: (reservaId: string, estado: Reserva['estado']) => void;

  // Horarios
  crearHorario: (canchaId: string, hora: string) => { ok: boolean; mensaje: string };
  alternarDisponibilidadHorario: (horarioId: string) => void;
  eliminarHorario: (horarioId: string) => void;

  // Carrito y tienda
  agregarAlCarrito: (productoId: string, cantidad?: number) => { ok: boolean; mensaje: string };
  actualizarCantidadCarrito: (productoId: string, cantidad: number) => void;
  quitarDelCarrito: (productoId: string) => void;
  vaciarCarrito: () => void;

  // Pagos y ventas
  iniciarCheckout: (info: Checkout) => void;
  cancelarCheckout: () => void;
  registrarPago: (
    info: Omit<Pago, 'id' | 'usuarioId' | 'estado' | 'fecha'>,
  ) => { ok: boolean; mensaje: string };
  cambiarEstadoPago: (pagoId: string, estado: Pago['estado']) => void;

  // Productos
  guardarProducto: (producto: Producto) => void;
  eliminarProducto: (productoId: string) => void;
  descontarStock: (productoId: string, cantidad: number) => boolean;

  // Notificaciones
  marcarNotificacionesLeidas: (usuarioId: string) => void;

  // Utilidades
  puedeReservar: (canchaId: string, fecha: string, hora: string) => boolean;
  siguienteCodigoReserva: string;
}

const Contexto = createContext<ContextoApp | null>(null);

/** Restaurar datos o iniciar con la demostración, y persistir de inmediato */
function datosInicialesOGuardados(): Datos {
  const existentes = cargarDatos();
  if (existentes && existentes.usuarios?.length) return existentes;
  guardarDatos(DATOS_INICIALES);
  return DATOS_INICIALES;
}

export function ProveedorApp({ children }: { children: ReactNode }) {
  const [datos, setDatos] = useState<Datos>(datosInicialesOGuardados);
  const [usuarioId, setUsuarioId] = useState<string | null>(() => leerSesion());
  const [carrito, setCarrito] = useState<CarritoItem[]>(() => cargarCarrito());
  const [checkout, setCheckout] = useState<Checkout | null>(null);

  const usuarioActual = useMemo(
    () => datos.usuarios.find((u) => u.id === usuarioId) ?? null,
    [datos.usuarios, usuarioId],
  );

  /** Actualiza los datos y los persiste en LocalStorage */
  const actualizar = useCallback((cambios: (d: Datos) => Datos) => {
    setDatos((prev) => {
      const nuevos = cambios(prev);
      guardarDatos(nuevos);
      return nuevos;
    });
  }, []);

  const actualizarCarrito = useCallback((nuevo: CarritoItem[]) => {
    setCarrito(nuevo);
    guardarCarrito(nuevo);
  }, []);

  // ---------------------------------------------------------
  // Autenticación
  // ---------------------------------------------------------

  const iniciarSesion: ContextoApp['iniciarSesion'] = (correo, password) => {
    const usuario = datos.usuarios.find(
      (u) => u.correo.toLowerCase() === correo.trim().toLowerCase(),
    );
    if (!usuario) return { ok: false, mensaje: 'No existe una cuenta con ese correo.' };
    if (usuario.password !== password) return { ok: false, mensaje: 'La contraseña es incorrecta.' };
    setUsuarioId(usuario.id);
    guardarSesion(usuario.id);
    return { ok: true, mensaje: `¡Bienvenido, ${usuario.nombre}!` };
  };

  const registrarUsuario: ContextoApp['registrarUsuario'] = (
    nombre,
    apellidos,
    correo,
    telefono,
    password,
  ) => {
    const existe = datos.usuarios.some(
      (u) => u.correo.toLowerCase() === correo.trim().toLowerCase(),
    );
    if (existe) return { ok: false, mensaje: 'Ya hay una cuenta registrada con ese correo.' };
    const nuevo: Usuario = {
      id: `u-${Date.now()}`,
      nombre: nombre.trim(),
      apellidos: apellidos.trim(),
      correo: correo.trim().toLowerCase(),
      telefono: telefono.trim(),
      password,
      rol: 'usuario',
    };
    actualizar((d) => ({ ...d, usuarios: [...d.usuarios, nuevo] }));
    setUsuarioId(nuevo.id);
    guardarSesion(nuevo.id);
    return { ok: true, mensaje: 'Cuenta creada con éxito.' };
  };

  /** Recuperación simulada: en un sistema real se enviaría un correo */
  const recuperarPassword: ContextoApp['recuperarPassword'] = (correo) => {
    const existe = datos.usuarios.some(
      (u) => u.correo.toLowerCase() === correo.trim().toLowerCase(),
    );
    if (!existe) return { ok: false, mensaje: 'No existe una cuenta con ese correo.' };
    return {
      ok: true,
      mensaje: 'Te enviamos un enlace de recuperación a tu correo (simulado en el prototipo).',
    };
  };

  const cerrarSesion = () => {
    setUsuarioId(null);
    guardarSesion(null);
    setCheckout(null);
  };

  // ---------------------------------------------------------
  // Reservas
  // ---------------------------------------------------------

  /** Verifica que la cancha exista, la franja esté activa y nadie la haya tomado */
  const puedeReservar: ContextoApp['puedeReservar'] = (canchaId, fecha, hora) => {
    const franjaActiva = datos.horarios.some(
      (h) => h.canchaId === canchaId && h.hora === hora && h.disponible,
    );
    const tomada = datos.reservas.some(
      (r) =>
        r.canchaId === canchaId &&
        r.fecha === fecha &&
        r.hora === hora &&
        (r.estado === 'confirmada' || r.estado === 'pendiente'),
    );
    return franjaActiva && !tomada;
  };

  const reservar: ContextoApp['reservar'] = (canchaId, fecha, hora) => {
    if (!usuarioActual) return { ok: false, mensaje: 'Debes iniciar sesión para reservar.' };
    const cancha = datos.canchas.find((c) => c.id === canchaId);
    if (!cancha) return { ok: false, mensaje: 'Cancha no encontrada.' };
    if (!puedeReservar(canchaId, fecha, hora))
      return { ok: false, mensaje: 'Ese horario ya no está disponible. Elige otro.' };

    const reserva: Reserva = {
      id: `r-${Date.now()}`,
      codigo: siguienteCodigoReserva,
      usuarioId: usuarioActual.id,
      canchaId,
      fecha,
      hora,
      precio: cancha.precioHora,
      estado: 'pendiente',
    };
    actualizar((d) => ({
      ...d,
      reservas: [...d.reservas, reserva],
      notificaciones: [
        {
          id: `n-${Date.now()}`,
          usuarioId: usuarioActual.id,
          titulo: 'Reserva registrada',
          mensaje: `Reserva ${reserva.codigo} en ${cancha.nombre} el ${fecha} a las ${hora}. Completa el pago para confirmarla.`,
          fecha: new Date().toISOString(),
          leida: false,
          tipo: 'reserva',
        },
        ...d.notificaciones,
      ],
    }));
    return { ok: true, mensaje: 'Reserva registrada.', reserva };
  };

  const cambiarEstadoReserva: ContextoApp['cambiarEstadoReserva'] = (reservaId, estado) => {
    actualizar((d) => ({
      ...d,
      reservas: d.reservas.map((r) => (r.id === reservaId ? { ...r, estado } : r)),
      notificaciones:
        estado === 'confirmada' || estado === 'rechazada' || estado === 'cancelada'
          ? [
              {
                id: `n-${Date.now()}-${reservaId}`,
                usuarioId: d.reservas.find((r) => r.id === reservaId)?.usuarioId ?? '',
                titulo:
                  estado === 'confirmada'
                    ? 'Reserva confirmada'
                    : estado === 'rechazada'
                      ? 'Reserva rechazada'
                      : 'Reserva cancelada',
                mensaje: `Tu reserva ${d.reservas.find((r) => r.id === reservaId)?.codigo ?? ''} fue ${
                  estado === 'confirmada' ? 'confirmada' : estado
                }.`,
                fecha: new Date().toISOString(),
                leida: false,
                tipo: 'reserva' as const,
              },
              ...d.notificaciones,
            ]
          : d.notificaciones,
    }));
  };

  // ---------------------------------------------------------
  // Horarios
  // ---------------------------------------------------------

  const crearHorario: ContextoApp['crearHorario'] = (canchaId, hora) => {
    const existe = datos.horarios.some((h) => h.canchaId === canchaId && h.hora === hora);
    if (existe) return { ok: false, mensaje: 'Ya existe ese horario para la cancha.' };
    const nuevo: Horario = { id: `h-${Date.now()}`, canchaId, hora, disponible: true };
    actualizar((d) => ({ ...d, horarios: [...d.horarios, nuevo] }));
    return { ok: true, mensaje: 'Horario creado.' };
  };

  const alternarDisponibilidadHorario: ContextoApp['alternarDisponibilidadHorario'] = (horarioId) => {
    actualizar((d) => ({
      ...d,
      horarios: d.horarios.map((h) =>
        h.id === horarioId ? { ...h, disponible: !h.disponible } : h,
      ),
    }));
  };

  const eliminarHorario: ContextoApp['eliminarHorario'] = (horarioId) => {
    actualizar((d) => ({ ...d, horarios: d.horarios.filter((h) => h.id !== horarioId) }));
  };

  // ---------------------------------------------------------
  // Carrito
  // ---------------------------------------------------------

  const agregarAlCarrito: ContextoApp['agregarAlCarrito'] = (productoId, cantidad = 1) => {
    const producto = datos.productos.find((p) => p.id === productoId);
    if (!producto) return { ok: false, mensaje: 'Producto no encontrado.' };
    const enCarrito = carrito.find((i) => i.productoId === productoId)?.cantidad ?? 0;
    if (enCarrito + cantidad > producto.stock)
      return { ok: false, mensaje: `Solo quedan ${producto.stock} unidades.` };
    actualizarCarrito(
      enCarrito === 0
        ? [...carrito, { productoId, cantidad }]
        : carrito.map((i) =>
            i.productoId === productoId ? { ...i, cantidad: i.cantidad + cantidad } : i,
          ),
    );
    return { ok: true, mensaje: `${producto.nombre} agregado al carrito.` };
  };

  const actualizarCantidadCarrito: ContextoApp['actualizarCantidadCarrito'] = (productoId, cantidad) => {
    const producto = datos.productos.find((p) => p.id === productoId);
    if (!producto) return;
    if (cantidad <= 0) {
      quitarDelCarrito(productoId);
      return;
    }
    if (cantidad > producto.stock) return; // No permitir exceder el stock
    actualizarCarrito(carrito.map((i) => (i.productoId === productoId ? { ...i, cantidad } : i)));
  };

  const quitarDelCarrito: ContextoApp['quitarDelCarrito'] = (productoId) => {
    actualizarCarrito(carrito.filter((i) => i.productoId !== productoId));
  };

  const vaciarCarrito = () => actualizarCarrito([]);

  // ---------------------------------------------------------
  // Pagos y ventas
  // ---------------------------------------------------------

  const iniciarCheckout: ContextoApp['iniciarCheckout'] = (info) => {
    // Si viene de la tienda, registrar primero la venta pendiente de pago
    if (info.tipo === 'tienda' && info.ventaPendiente) {
      actualizar((d) => ({ ...d, ventas: [info.ventaPendiente!, ...d.ventas] }));
    }
    setCheckout(info);
  };
  const cancelarCheckout = () => setCheckout(null);

  /** Registra un pago simulado; si es de tienda, descuenta stock y crea la venta */
  const registrarPago: ContextoApp['registrarPago'] = (info) => {
    if (!usuarioActual) return { ok: false, mensaje: 'Debes iniciar sesión.' };
    if (!info.referencia.trim())
      return { ok: false, mensaje: 'Ingresa la referencia de la transacción.' };

    const nuevoPago: Pago = {
      id: `pg-${Date.now()}`,
      usuarioId: usuarioActual.id,
      estado: 'pendiente',
      fecha: new Date().toISOString(),
      ...info,
    };

    actualizar((d) => {
      let productos = d.productos;
      const ventas = [...d.ventas];

      if (info.tipo === 'tienda') {
        // Descontar inventario según los ítems comprados
        const venta = d.ventas.find((v) => v.id === info.referenciaId);
        if (venta) {
          productos = d.productos.map((p) => {
            const item = venta.items.find((i) => i.productoId === p.id);
            return item ? { ...p, stock: Math.max(0, p.stock - item.cantidad) } : p;
          });
        }
      }

      if (info.tipo === 'tienda') {
        const venta = ventas.find((v) => v.id === info.referenciaId);
        if (venta) venta.estadoPago = 'pendiente';
      }

      return {
        ...d,
        productos,
        ventas,
        pagos: [nuevoPago, ...d.pagos],
        notificaciones: [
          {
            id: `n-${Date.now()}`,
            usuarioId: usuarioActual.id,
            titulo: 'Pago registrado',
            mensaje: `Tu pago de $${info.monto.toFixed(2)} está pendiente de revisión.`,
            fecha: new Date().toISOString(),
            leida: false,
            tipo: 'pago' as const,
          },
          ...d.notificaciones,
        ],
      };
    });
    setCheckout(null);
    return { ok: true, mensaje: 'Pago registrado. Queda pendiente de aprobación.' };
  };

  const cambiarEstadoPago: ContextoApp['cambiarEstadoPago'] = (pagoId, estado) => {
    actualizar((d) => {
      const pago = d.pagos.find((p) => p.id === pagoId);
      if (!pago) return d;
      const pagos = d.pagos.map((p) => (p.id === pagoId ? { ...p, estado } : p));

      // Al aprobar o rechazar un pago se actualiza la reserva o venta relacionada
      let reservas = d.reservas;
      let ventas = d.ventas;
      if (pago.tipo === 'reserva') {
        reservas = d.reservas.map((r) =>
          r.id === pago.referenciaId
            ? { ...r, estado: estado === 'aprobado' ? 'confirmada' : 'rechazada' }
            : r,
        );
      } else {
        ventas = d.ventas.map((v) => (v.id === pago.referenciaId ? { ...v, estadoPago: estado } : v));
      }

      return {
        ...d,
        pagos,
        reservas,
        ventas,
        notificaciones: [
          {
            id: `n-${Date.now()}-${pagoId}`,
            usuarioId: pago.usuarioId,
            titulo: estado === 'aprobado' ? 'Pago aprobado' : 'Pago rechazado',
            mensaje: `Tu pago de $${pago.monto.toFixed(2)} fue ${estado}.`,
            fecha: new Date().toISOString(),
            leida: false,
            tipo: 'pago' as const,
          },
          ...d.notificaciones,
        ],
      };
    });
  };

  // ---------------------------------------------------------
  // Productos
  // ---------------------------------------------------------

  const guardarProducto: ContextoApp['guardarProducto'] = (producto) => {
    actualizar((d) => ({
      ...d,
      productos: d.productos.some((p) => p.id === producto.id)
        ? d.productos.map((p) => (p.id === producto.id ? producto : p))
        : [...d.productos, producto],
    }));
  };

  const eliminarProducto: ContextoApp['eliminarProducto'] = (productoId) => {
    actualizar((d) => ({
      ...d,
      productos: d.productos.filter((p) => p.id !== productoId),
    }));
    // También retirarlo del carrito si estaba agregado
    actualizarCarrito(carrito.filter((i) => i.productoId !== productoId));
  };

  const descontarStock: ContextoApp['descontarStock'] = (productoId, cantidad) => {
    const producto = datos.productos.find((p) => p.id === productoId);
    if (!producto || producto.stock < cantidad) return false;
    actualizar((d) => ({
      ...d,
      productos: d.productos.map((p) =>
        p.id === productoId ? { ...p, stock: p.stock - cantidad } : p,
      ),
    }));
    return true;
  };

  // ---------------------------------------------------------
  // Notificaciones
  // ---------------------------------------------------------

  const marcarNotificacionesLeidas: ContextoApp['marcarNotificacionesLeidas'] = (uid) => {
    actualizar((d) => ({
      ...d,
      notificaciones: d.notificaciones.map((n) => (n.usuarioId === uid ? { ...n, leida: true } : n)),
    }));
  };

  // Genera el siguiente código visible para una reserva, ej: RG-104
  const siguienteCodigoReserva = useMemo(() => {
    const maximo = datos.reservas.reduce((max, r) => {
      const num = Number(r.codigo.replace('RG-', ''));
      return Number.isFinite(num) ? Math.max(max, num) : max;
    }, 100);
    return `RG-${maximo + 1}`;
  }, [datos.reservas]);

  const valor: ContextoApp = {
    datos,
    usuarioActual,
    carrito,
    checkout,
    iniciarSesion,
    registrarUsuario,
    recuperarPassword,
    cerrarSesion,
    reservar,
    cambiarEstadoReserva,
    crearHorario,
    alternarDisponibilidadHorario,
    eliminarHorario,
    agregarAlCarrito,
    actualizarCantidadCarrito,
    quitarDelCarrito,
    vaciarCarrito,
    iniciarCheckout,
    cancelarCheckout,
    registrarPago,
    cambiarEstadoPago,
    guardarProducto,
    eliminarProducto,
    descontarStock,
    marcarNotificacionesLeidas,
    puedeReservar,
    siguienteCodigoReserva,
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

/** Hook principal para acceder al estado y acciones globales */
export function usarApp(): ContextoApp {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('usarApp debe usarse dentro de ProveedorApp');
  return ctx;
}

/** Hook para escuchar los datos y derivar valores (ej: carrito con productos) */
export function usarCarritoConProductos(): {
  productoId: string;
  cantidad: number;
  producto: Producto;
}[] {
  const { carrito, datos } = usarApp();
  return carrito
    .map((item) => {
      const producto = datos.productos.find((p) => p.id === item.productoId);
      return producto ? { ...item, producto } : null;
    })
    .filter((i): i is { productoId: string; cantidad: number; producto: Producto } => i !== null);
}

export type { Cancha, Notificacion, Venta };
