import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, ShoppingCart, PackageX } from 'lucide-react';
import { EncabezadoUsuario, ContenidoUsuario } from '@/usuario/DisenoUsuario';
import { usarApp, usarCarritoConProductos } from '@/contexto/AppContexto';
import { ImagenProvisional } from '@/components/ImagenProvisional';
import { usarAvisos } from '@/components/Avisos';
import { formatearPrecio } from '@/lib/almacenamiento';
import type { Producto } from '@/types';

// ============================================================
// Módulo de tienda: catálogo + carrito de compras
// ============================================================

const ICONOS_CATEGORIA: Record<string, React.ReactNode> = {
  Bebidas: '🥤',
  Snacks: '🍿',
  Deportes: '⚽',
};

export function PaginaTienda() {
  const { agregarAlCarrito, actualizarCantidadCarrito, quitarDelCarrito, vaciarCarrito, datos, iniciarCheckout, usuarioActual } = usarApp();
  const itemsCarrito = usarCarritoConProductos();
  const avisar = usarAvisos();
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [categoria, setCategoria] = useState('Todas');

  const categorias = ['Todas', ...new Set(datos.productos.map((p) => p.categoria))];
  const productos = categoria === 'Todas' ? datos.productos : datos.productos.filter((p) => p.categoria === categoria);

  const subtotal = itemsCarrito.reduce((s, i) => s + i.producto.precio * i.cantidad, 0);

  const alAgregar = (p: Producto) => {
    const r = agregarAlCarrito(p.id);
    avisar(r.mensaje, r.ok ? 'exito' : 'error');
  };

  /** Pasa al pago: crea la venta pendiente y abre el módulo de pagos */
  const irAPagar = () => {
    if (!usuarioActual) return;
    if (itemsCarrito.length === 0) return avisar('Tu carrito está vacío.', 'error');
    // Registrar la venta como pendiente de pago
    const venta = {
      id: `v-${Date.now()}`,
      usuarioId: usuarioActual.id,
      items: itemsCarrito.map((i) => ({
        productoId: i.productoId,
        nombre: i.producto.nombre,
        cantidad: i.cantidad,
        precio: i.producto.precio,
      })),
      total: subtotal,
      fecha: new Date().toISOString(),
      estadoPago: 'pendiente' as const,
    };
    // Guardar la venta en el contexto usando el registro de pago diferido:
    // primero registramos la venta, luego iniciamos el checkout hacia ella.
    iniciarCheckout({
      tipo: 'tienda',
      referenciaId: venta.id,
      monto: subtotal,
      descripcion: `Compra de ${itemsCarrito.length} producto(s) en la tienda`,
      ventaPendiente: venta,
    });
    setCarritoAbierto(false);
  };

  return (
    <>
      <EncabezadoUsuario titulo="Tienda ReservaGol" />
      <ContenidoUsuario>
        {/* Filtro por categorías */}
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
          {categorias.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoria(cat)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                categoria === cat
                  ? 'bg-gol-600 text-white shadow'
                  : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
              }`}
            >
              {cat !== 'Todas' && ICONOS_CATEGORIA[cat]} {cat}
            </button>
          ))}
        </div>

        {/* Catálogo de productos */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {productos.map((p) => {
            const agotado = p.stock === 0;
            const enCarrito = itemsCarrito.find((i) => i.productoId === p.id)?.cantidad ?? 0;
            return (
              <div key={p.id} className="tarjeta group overflow-hidden transition hover:shadow-md">
                <div className="relative">
                  <ImagenProvisional
                    src={p.imagen}
                    alt={p.nombre}
                    className="h-28 w-full"
                    icono={<span className="text-3xl">{ICONOS_CATEGORIA[p.categoria] ?? '📦'}</span>}
                    etiqueta={p.categoria}
                  />
                  {agotado && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs font-bold uppercase tracking-wider text-white">
                      Agotado
                    </span>
                  )}
                  {p.stock > 0 && p.stock <= 10 && (
                    <span className="absolute left-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      ¡Últimas {p.stock}!
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate text-sm font-semibold text-gray-900">{p.nombre}</p>
                  <p className="line-clamp-2 text-xs text-gray-500">{p.descripcion}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-bold text-gol-700">{formatearPrecio(p.precio)}</span>
                    <span className="text-[11px] text-gray-400">Stock: {p.stock}</span>
                  </div>
                  {enCarrito > 0 ? (
                    // Control de cantidad cuando el producto ya está en el carrito
                    <div className="mt-2 flex items-center justify-between rounded-xl bg-gol-50 p-1 ring-1 ring-gol-200">
                      <button
                        onClick={() => actualizarCantidadCarrito(p.id, enCarrito - 1)}
                        className="rounded-lg p-1.5 text-gol-700 transition hover:bg-gol-100"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-sm font-bold text-gol-800">{enCarrito}</span>
                      <button
                        onClick={() => {
                          const r = agregarAlCarrito(p.id);
                          if (!r.ok) avisar(r.mensaje, 'error');
                        }}
                        className="rounded-lg p-1.5 text-gol-700 transition hover:bg-gol-100"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      disabled={agotado}
                      onClick={() => alAgregar(p)}
                      className="btn-primario mt-2 w-full py-2 text-xs"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Agregar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ContenidoUsuario>

      {/* Barra flotante del carrito */}
      {itemsCarrito.length > 0 && !carritoAbierto && (
        <button
          onClick={() => setCarritoAbierto(true)}
          className="fixed bottom-20 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-2xl bg-carbón-900 px-5 py-3.5 text-white shadow-xl transition hover:bg-carbón-800 md:bottom-6 animate-deslizar-arriba"
        >
          <span className="flex items-center gap-2 text-sm font-semibold">
            <ShoppingBag className="h-5 w-5 text-gol-400" />
            {itemsCarrito.reduce((s, i) => s + i.cantidad, 0)} producto(s)
          </span>
          <span className="font-display font-bold">{formatearPrecio(subtotal)}</span>
        </button>
      )}

      {/* Panel del carrito */}
      {carritoAbierto && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4 animate-aparecer"
          onClick={() => setCarritoAbierto(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl animate-deslizar-arriba sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-gray-900">Tu carrito</h3>
              <button
                onClick={() => setCarritoAbierto(false)}
                className="rounded-full p-2 text-gray-400 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            {itemsCarrito.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center">
                <PackageX className="h-10 w-10 text-gray-300" />
                <p className="text-sm text-gray-500">Tu carrito está vacío.</p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {itemsCarrito.map((i) => (
                    <div key={i.productoId} className="flex items-center gap-3">
                      <ImagenProvisional
                        src={i.producto.imagen}
                        alt={i.producto.nombre}
                        className="h-14 w-14 shrink-0 rounded-xl"
                        icono={<span className="text-xl">{ICONOS_CATEGORIA[i.producto.categoria] ?? '📦'}</span>}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">{i.producto.nombre}</p>
                        <p className="text-xs text-gray-500">{formatearPrecio(i.producto.precio)} c/u</p>
                        <div className="mt-1 flex items-center gap-2">
                          <button
                            onClick={() => actualizarCantidadCarrito(i.productoId, i.cantidad - 1)}
                            className="rounded-lg bg-gray-100 p-1 text-gray-600 transition hover:bg-gray-200"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-bold">{i.cantidad}</span>
                          <button
                            onClick={() => {
                              const r = agregarAlCarrito(i.productoId);
                              if (!r.ok) avisar(r.mensaje, 'error');
                            }}
                            className="rounded-lg bg-gray-100 p-1 text-gray-600 transition hover:bg-gray-200"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => quitarDelCarrito(i.productoId)}
                            className="ml-auto rounded-lg p-1 text-red-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-gray-900">
                        {formatearPrecio(i.producto.precio * i.cantidad)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Resumen de la compra */}
                <div className="mt-5 space-y-1.5 rounded-xl bg-gray-50 p-4 text-sm ring-1 ring-gray-200">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>{formatearPrecio(subtotal)}</span>
                  </div>
                  <div className="flex justify-between font-display text-base font-bold text-gray-900">
                    <span>Total</span>
                    <span>{formatearPrecio(subtotal)}</span>
                  </div>
                </div>
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => {
                      vaciarCarrito();
                      avisar('Carrito vaciado.');
                    }}
                    className="btn-secundario"
                  >
                    Vaciar
                  </button>
                  <button onClick={irAPagar} className="btn-primario flex-1 py-3">
                    Continuar al pago
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
