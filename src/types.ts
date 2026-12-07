// ============================================================
// Tipos globales del sistema ReservaGol
// ============================================================

export type Rol = 'usuario' | 'admin';

/** Usuario del sistema (cliente o administrador) */
export interface Usuario {
  id: string;
  nombre: string;
  apellidos: string;
  correo: string;
  telefono: string;
  password: string; // Solo para el prototipo: en producción iría cifrado en el backend
  rol: Rol;
}

/** Cancha de fútbol disponible para reservar */
export interface Cancha {
  id: string;
  nombre: string;
  tipo: string; // Ej: "Fútbol 5", "Fútbol 7"
  descripcion: string;
  precioHora: number;
  imagen: string; // Ruta local, puede no existir todavía
}

/** Franja horaria configurada para una cancha */
export interface Horario {
  id: string;
  canchaId: string;
  hora: string; // Ej: "18:00"
  disponible: boolean; // El administrador puede activarla o desactivarla
}

export type EstadoReserva = 'pendiente' | 'confirmada' | 'rechazada' | 'cancelada';

/** Reserva de una cancha en una fecha y hora específicas */
export interface Reserva {
  id: string;
  codigo: string; // Código visible para el cliente, ej: RG-104
  usuarioId: string;
  canchaId: string;
  fecha: string; // Formato ISO: yyyy-mm-dd
  hora: string;
  precio: number;
  estado: EstadoReserva;
}

export type MetodoPago = 'transferencia' | 'qr';
export type EstadoPago = 'pendiente' | 'aprobado' | 'rechazado';

/** Pago simulado de una reserva o de una compra de tienda */
export interface Pago {
  id: string;
  tipo: 'reserva' | 'tienda';
  referenciaId: string; // id de la reserva o de la venta
  usuarioId: string;
  metodo: MetodoPago;
  monto: number;
  estado: EstadoPago;
  fecha: string; // Fecha y hora de registro
  referencia: string; // Código de transacción ingresado por el cliente
  banco?: string;
  titular?: string;
  cuenta?: string;
  comprobante?: string; // Nombre del archivo adjuntado (demostración)
}

/** Ítem dentro de una venta de la tienda */
export interface ItemVenta {
  productoId: string;
  nombre: string;
  cantidad: number;
  precio: number;
}

/** Venta de la tienda asociada a un pago */
export interface Venta {
  id: string;
  usuarioId: string;
  items: ItemVenta[];
  total: number;
  fecha: string;
  estadoPago: EstadoPago;
}

/** Producto de la tienda deportiva */
export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria: string;
  imagen: string; // Ruta local, puede no existir todavía
}

/** Notificación interna simulada */
export interface Notificacion {
  id: string;
  usuarioId: string;
  titulo: string;
  mensaje: string;
  fecha: string;
  leida: boolean;
  tipo: 'reserva' | 'pago' | 'tienda' | 'recordatorio';
}

/** Ítem del carrito de compras (solo guarda id y cantidad) */
export interface CarritoItem {
  productoId: string;
  cantidad: number;
}

/** Información del proceso de pago en curso (reserva o compra) */
export interface Checkout {
  tipo: 'reserva' | 'tienda';
  referenciaId: string;
  monto: number;
  descripcion: string;
  /** Venta pendiente creada al continuar desde el carrito de la tienda */
  ventaPendiente?: Venta;
}

/** Estado global persistido en LocalStorage */
export interface Datos {
  usuarios: Usuario[];
  canchas: Cancha[];
  horarios: Horario[];
  reservas: Reserva[];
  productos: Producto[];
  pagos: Pago[];
  ventas: Venta[];
  notificaciones: Notificacion[];
}
