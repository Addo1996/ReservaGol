import type { CarritoItem, Datos } from '@/types';

// ============================================================
// Persistencia en LocalStorage + helpers de formato
// ============================================================

const CLAVE = 'reservagol-datos';
const CLAVE_SESION = 'reservagol-sesion';
const CLAVE_CARRITO = 'reservagol-carrito';

/** Lee todos los datos del prototipo desde LocalStorage */
export function cargarDatos(): Datos {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) return JSON.parse(crudo) as Datos;
  } catch {
    // Si los datos están corruptos se regeneran desde cero
  }
  return null as unknown as Datos;
}

/** Guarda todos los datos del prototipo en LocalStorage */
export function guardarDatos(datos: Datos): void {
  localStorage.setItem(CLAVE, JSON.stringify(datos));
}

/** Guarda / elimina la sesión activa (id del usuario) */
export function guardarSesion(usuarioId: string | null): void {
  if (usuarioId) localStorage.setItem(CLAVE_SESION, usuarioId);
  else localStorage.removeItem(CLAVE_SESION);
}

/** Recupera el id del usuario con sesión activa */
export function leerSesion(): string | null {
  return localStorage.getItem(CLAVE_SESION);
}

export function guardarCarrito(carrito: CarritoItem[]): void {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
}

export function leerCarrito(): CarritoItem[] {
  try {
    const crudo = localStorage.getItem(CLAVE_CARRITO);
    if (crudo) return JSON.parse(crudo) as CarritoItem[];
  } catch {
    // Carrito corrupto: se ignora
  }
  return [];
}

/** Formatea un monto como dólares */
export function formatearPrecio(monto: number): string {
  return `$${monto.toFixed(2)}`;
}

/** Formatea una fecha ISO (yyyy-mm-dd) como texto legible */
export function formatearFecha(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${d} ${meses[m - 1]} ${y}`;
}

/** Fecha de hoy en formato ISO (yyyy-mm-dd), sin zona horaria */
export function hoyISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
