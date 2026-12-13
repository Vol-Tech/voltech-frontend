import React, { useState, useEffect } from 'react';
import { obtenerProductos, obtenerCategorias, borrarProducto, crearProd, actualizarProducto } from '../services/api';

const ListadoProductos = ({ soloLectura = false }) => {
  const [listaProductos, setListaProductos] = useState([]);
  const [listaCategorias, setListaCategorias] = useState([]);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [productoDetalle, setProductoDetalle] = useState(null);

  const [formData, setFormData] = useState({
    id: null,
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '',
    categoriaId: '',
    imagen_url: ''
  });

  const cargarProductos = async () => {
    const datos = await obtenerProductos();
    setListaProductos(datos);
  };

  useEffect(() => {
    cargarProductos().catch((error) => setError(error.message));
    if (!soloLectura) {
      obtenerCategorias()
        .then(setListaCategorias)
        .catch((error) => setError(error.message));
    }
  }, [soloLectura]);

  const handleEliminar = async (id) => {
    if (soloLectura) return;
    const confirmar = window.confirm('¿Estás seguro de que deseas eliminar este producto?');
    if (confirmar) {
      try {
        await borrarProducto(id);
        await cargarProductos();
        setError('');
      } catch (error) {
        setError(error.message);
      }
    }
  };

  const handleAbrirCrear = () => {
    if (soloLectura) return;
    setError('');
    setModoEdicion(false);
    setFormData({
      id: null,
      nombre: '',
      descripcion: '',
      precio: '',
      stock: '',
      categoriaId: listaCategorias[0]?.id ?? '',
      imagen_url: ''
    });
    setShowModal(true);
  };

  const handleAbrirEditar = (producto) => {
    if (soloLectura) return;
    setError('');
    setModoEdicion(true);
    setFormData({
      id: producto.id,
      nombre: producto.nombre,
      descripcion: producto.descripcion || '',
      precio: Number(producto.precio),
      stock: producto.stock,
      categoriaId: producto.categoriaId,
      imagen_url: producto.imagen_url || producto.imagen || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (soloLectura) return;

    const payload = {
      nombre: formData.nombre,
      descripcion: formData.descripcion || `Producto ${formData.nombre}`,
      precio: Number(formData.precio),
      stock: Number(formData.stock),
      categoriaId: Number(formData.categoriaId),
      imagenUrl: formData.imagen_url || null
    };

    try {
      if (modoEdicion) {
        await actualizarProducto(formData.id, payload);
      } else {
        await crearProd(payload);
      }

      await cargarProductos();
      setShowModal(false);
      setError('');
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow-sm mb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-dark m-0">
          <i className="bi bi-box-seam me-2"></i>
          {soloLectura ? 'Catálogo de Productos' : 'Gestión de Productos'}
        </h2>
        {!soloLectura && (
          <button className="btn btn-success fw-bold shadow-sm" onClick={handleAbrirCrear}>
            + Nuevo Producto
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {/* TABLA DE PRODUCTOS */}
      <div className="table-responsive">
        <table className="table table-hover align-middle border">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {listaProductos.length > 0 ? (
              listaProductos.map((prod) => (
                <tr key={prod.id}>
                  <td className="fw-bold">{prod.id}</td>
                  <td>
                    <img
                      src={prod.imagen_url}
                      alt={prod.nombre}
                      style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                      className="rounded border"
                    />
                  </td>
                  <td>{prod.nombre}</td>
                  <td className="text-capitalize">{prod.categoria}</td>
                  <td>${Number(prod.precio).toLocaleString('es-CL')}</td>
                  <td>
                    <span className={`badge ${prod.stock > 5 ? 'bg-success' : 'bg-danger'}`}>
                      {prod.stock} u.
                    </span>
                  </td>
                  <td className="text-center">
                    <button
                      className="btn btn-sm btn-outline-dark me-2 shadow-sm"
                      onClick={() => setProductoDetalle(prod)}
                    >
                      <i className="bi bi-eye-fill me-2"></i>
                      Ver Detalle
                    </button>

                    {!soloLectura && (
                      <>
                        <button
                          className="btn btn-sm btn-primary me-2 shadow-sm"
                          onClick={() => handleAbrirEditar(prod)}
                        >
                          <i className="bi bi-pencil-fill me-2"></i>
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-danger shadow-sm"
                          onClick={() => handleEliminar(prod.id)}
                        >
                          <i className="bi bi-trash me-2"></i>
                          Eliminar
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center text-muted py-4">
                  No hay productos registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL DE DETALLE (Visible para Administrador y Vendedor) */}
      {productoDetalle && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-box-seam-fill me-2"></i>
                  Detalle de Producto #{productoDetalle.id}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setProductoDetalle(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="text-center mb-3">
                  <img
                    src={productoDetalle.imagen_url || productoDetalle.imagen}
                    alt={productoDetalle.nombre}
                    className="img-fluid rounded border"
                    style={{ maxHeight: '180px', objectFit: 'contain' }}
                  />
                </div>
                <h5 className="fw-bold text-dark">{productoDetalle.nombre}</h5>
                <p className="text-muted">{productoDetalle.descripcion || 'Sin descripción disponible.'}</p>
                <ul className="list-group list-group-flush">
                  <li className="list-group-item d-flex justify-content-between">
                    <strong>Categoría:</strong>
                    <span className="text-capitalize">{productoDetalle.categoria}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <strong>Precio:</strong>
                    <span>${Number(productoDetalle.precio).toLocaleString('es-CL')}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <strong>Stock disponible:</strong>
                    <span>{productoDetalle.stock} unidades</span>
                  </li>
                </ul>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setProductoDetalle(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL FORMULARIO CREAR Y EDITAR (Solo Administrador) */}
      {!soloLectura && showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">
                  <i className={modoEdicion ? 'bi bi-pencil-fill me-2' : 'bi bi-plus-lg me-2'}></i>
                  {modoEdicion ? 'Editar Producto' : 'Nuevo Producto'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {error && <div className="alert alert-danger" role="alert">{error}</div>}
                  <div className="mb-3">
                    <label className="form-label fw-bold">Nombre del Producto</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Descripción</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.descripcion}
                      onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                      placeholder="Descripción breve del producto"
                    />
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">Precio ($)</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.precio}
                        onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">Stock</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Categoría</label>
                    <select
                      className="form-select text-capitalize"
                      value={formData.categoriaId}
                      onChange={(e) => setFormData({ ...formData, categoriaId: e.target.value })}
                      required
                    >
                      {listaCategorias.length === 0 && <option value="">Sin categorías disponibles</option>}
                      {listaCategorias.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">URL de Imagen</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.imagen_url}
                      onChange={(e) => setFormData({ ...formData, imagen_url: e.target.value })}
                      placeholder="https://i.imgur.com/ejemplo.jpg"
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-success fw-bold" disabled={listaCategorias.length === 0}>
                    {modoEdicion ? 'Guardar Cambios' : 'Crear Producto'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListadoProductos;