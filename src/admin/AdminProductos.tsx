import { useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { usarApp } from '@/contexto/AppContexto';
import { usarAvisos } from '@/components/Avisos';
import { ModalConfirmacion } from '@/components/ModalConfirmacion';
import { ImagenProvisional } from '@/components/ImagenProvisional';
import { formatearPrecio } from '@/lib/almacenamiento';
import type { Producto } from '@/types';

const PRODUCTO_VACIO: Producto = {
  id: '',
  nombre: '',
  descripcion: '',
  precio: 0,
  stock: 0,
  categoria: 'Bebidas',
  imagen: '',
};

/** Gestión de productos: crear, editar, eliminar y cambiar precios */
export function AdminProductos() {
  const { datos, guardarProducto, eliminarProducto } = usarApp();
  const avisar = usarAvisos();
  const [busqueda, setBusqueda] = useState('');
  const [editando, setEditando] = useState<Producto | null>(null);
  const [eliminando, setEliminando] = useState<Producto | null>(null);

  const productos = datos.productos.filter((p) =>
    `${p.nombre} ${p.categoria}`.toLowerCase().includes(busqueda.toLowerCase()),
  );

  const alGuardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editando) return;
    // Validaciones básicas del formulario
    if (!editando.nombre.trim()) return avisar('El nombre es obligatorio.', 'error');
    if (editando.precio <= 0) return avisar('El precio debe ser mayor a 0.', 'error');
    if (editando.stock < 0) return avisar('El stock no puede ser negativo.', 'error');
    guardarProducto({
      ...editando,
      id: editando.id || `p-${Date.now()}`,
      imagen: editando.imagen || `/images/productos/${editando.nombre.toLowerCase().replace(/\s+/g, '-')}.jpg`,
    });
    avisar(editando.id ? 'Producto actualizado.' : 'Producto agregado.');
    setEditando(null);
  };

  return (
    <div className="animate-aparecer">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-gray-900">Productos</h2>
          <p className="text-sm text-gray-500">Agrega, edita o elimina productos de la tienda.</p>
        </div>
        <button onClick={() => setEditando({ ...PRODUCTO_VACIO })} className="btn-primario">
          <Plus className="h-4 w-4" /> Nuevo producto
        </button>
      </div>

      {/* Búsqueda */}
      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          className="campo pl-10"
          placeholder="Buscar producto..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {/* Tabla / tarjetas de productos */}
      <div className="tarjeta divide-y divide-gray-100">
        {productos.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-4 p-4">
            <ImagenProvisional
              src={p.imagen}
              alt={p.nombre}
              className="h-12 w-12 shrink-0 rounded-xl"
              etiqueta=""
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-gray-900">{p.nombre}</p>
              <p className="text-xs text-gray-500">
                {p.categoria} · Stock: {p.stock} · {formatearPrecio(p.precio)}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setEditando({ ...p })}
                className="btn-secundario px-3 py-1.5 text-xs"
              >
                <Pencil className="h-3.5 w-3.5" /> Editar
              </button>
              <button
                onClick={() => setEliminando(p)}
                className="rounded-xl p-2 text-red-500 transition hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {productos.length === 0 && (
          <p className="p-8 text-center text-sm text-gray-500">No se encontraron productos.</p>
        )}
      </div>

      {/* Formulario modal de producto */}
      {editando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-aparecer" onClick={() => setEditando(null)}>
          <form
            onSubmit={alGuardar}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl animate-deslizar-arriba"
          >
            <h3 className="font-display text-lg font-bold text-gray-900">
              {editando.id ? 'Editar producto' : 'Nuevo producto'}
            </h3>
            <div>
              <label className="etiqueta">Nombre</label>
              <input
                className="campo"
                value={editando.nombre}
                onChange={(e) => setEditando({ ...editando, nombre: e.target.value })}
              />
            </div>
            <div>
              <label className="etiqueta">Descripción</label>
              <textarea
                className="campo"
                rows={2}
                value={editando.descripcion}
                onChange={(e) => setEditando({ ...editando, descripcion: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="etiqueta">Precio ($)</label>
                <input
                  type="number"
                  min={0}
                  step={0.25}
                  className="campo"
                  value={editando.precio}
                  onChange={(e) => setEditando({ ...editando, precio: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="etiqueta">Stock</label>
                <input
                  type="number"
                  min={0}
                  className="campo"
                  value={editando.stock}
                  onChange={(e) => setEditando({ ...editando, stock: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="etiqueta">Categoría</label>
                <select
                  className="campo"
                  value={editando.categoria}
                  onChange={(e) => setEditando({ ...editando, categoria: e.target.value })}
                >
                  {['Bebidas', 'Snacks', 'Deportes'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="etiqueta">Ruta de imagen (local)</label>
              <input
                className="campo"
                placeholder="/images/productos/ejemplo.jpg"
                value={editando.imagen}
                onChange={(e) => setEditando({ ...editando, imagen: e.target.value })}
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setEditando(null)} className="btn-secundario flex-1">
                Cancelar
              </button>
              <button type="submit" className="btn-primario flex-1">
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmación de eliminación */}
      {eliminando && (
        <ModalConfirmacion
          titulo="Eliminar producto"
          mensaje={`¿Seguro que deseas eliminar "${eliminando.nombre}" de la tienda?`}
          textoConfirmar="Eliminar"
          peligro
          onConfirmar={() => {
            eliminarProducto(eliminando.id);
            avisar('Producto eliminado.');
            setEliminando(null);
          }}
          onCancelar={() => setEliminando(null)}
        />
      )}
    </div>
  );
}
