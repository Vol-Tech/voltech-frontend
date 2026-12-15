
import React, { useEffect, useState } from 'react';
import { obtenerPedidos } from '../services/api';

const ListadoOrdenes = ({ soloLectura = false }) => {
  const [ordenes, setOrdenes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [boletaActiva, setBoletaActiva] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerPedidos()
      .then(setOrdenes)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  const getColorEstado = (estado) => {
    switch (estado) {
      case 'PAGADO':
        return 'bg-success';
      case 'RECHAZADO':
        return 'bg-danger';
      case 'PENDIENTE':
        return 'bg-warning text-dark';
      default:
        return 'bg-secondary';
    }
  };

  const abrirBoleta = (orden) => {
    setBoletaActiva(orden);
    setShowModal(true);
  };

  const cerrarBoleta = () => {
    setShowModal(false);
    setBoletaActiva(null);
  };

  const formatearPrecio = (valor) =>
    Number(valor).toLocaleString('es-CL');

  const formatearFecha = (fecha) =>
    fecha ? new Date(fecha).toLocaleString('es-CL') : 'Sin fecha';

  return (
    <div className="bg-white p-4 rounded shadow-sm mb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-dark m-0">
          <i className="bi bi-receipt me-2"></i>
          {soloLectura ? 'Consulta de Órdenes' : 'Gestión de Órdenes'}
        </h2>
      </div>

      {cargando && <p>Cargando pedidos...</p>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!cargando && !error && ordenes.length === 0 && (
        <p>Todavía no hay pedidos registrados.</p>
      )}

      {!cargando && !error && ordenes.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover align-middle border">
            <thead className="table-dark">
              <tr>
                <th>ID Orden</th>
                <th>Usuario</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Estado</th>
                <th className="text-center">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {ordenes.map((orden) => (
                <tr key={orden.id}>
                  <td className="fw-bold text-primary">
                    #{orden.id}
                  </td>
                  <td>Usuario #{orden.usuarioId}</td>
                  <td>{formatearFecha(orden.fechaCreacion)}</td>
                  <td className="fw-bold">
                    ${formatearPrecio(orden.total)}
                  </td>
                  <td>
                    <span className={`badge ${getColorEstado(orden.estado)}`}>
                      {orden.estado}
                    </span>
                  </td>
                  <td className="text-center">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-dark"
                      onClick={() => abrirBoleta(orden)}
                    >
                      <i className="bi bi-eye-fill me-2"></i>
                      Ver detalle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && boletaActiva && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow-lg">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-receipt me-2"></i>
                  Detalle del pedido #{boletaActiva.id}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={cerrarBoleta}
                />
              </div>

              <div className="modal-body p-4">
                <div className="row mb-4 border-bottom pb-3">
                  <div className="col-sm-6">
                    <h6 className="mb-1 text-muted">Usuario:</h6>
                    <div className="fw-bold fs-5">
                      #{boletaActiva.usuarioId}
                    </div>
                  </div>

                  <div className="col-sm-6 text-sm-end mt-3 mt-sm-0">
                    <h6 className="mb-1 text-muted">
                      Información del pedido:
                    </h6>
                    <div>
                      <strong>Fecha:</strong>{' '}
                      {formatearFecha(boletaActiva.fechaCreacion)}
                    </div>
                    <div>
                      <strong>Estado:</strong>{' '}
                      <span
                        className={`badge ${getColorEstado(
                          boletaActiva.estado
                        )}`}
                      >
                        {boletaActiva.estado}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table table-bordered table-striped">
                    <thead className="table-light">
                      <tr>
                        <th>Producto</th>
                        <th className="text-center">Cantidad</th>
                        <th className="text-end">Precio Unit.</th>
                        <th className="text-end">Subtotal</th>
                      </tr>
                    </thead>

                    <tbody>
                      {boletaActiva.items.map((item) => (
                        <tr key={item.productoId}>
                          <td>{item.nombre}</td>
                          <td className="text-center">
                            {item.cantidad}
                          </td>
                          <td className="text-end">
                            ${formatearPrecio(item.precioUnitario)}
                          </td>
                          <td className="text-end fw-bold">
                            ${formatearPrecio(item.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>

                    <tfoot>
                      <tr>
                        <td
                          colSpan="3"
                          className="text-end fw-bold fs-5 border-0 pt-3"
                        >
                          TOTAL:
                        </td>
                        <td className="text-end fw-bold fs-5 border-0 pt-3 text-primary">
                          ${formatearPrecio(boletaActiva.total)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div className="modal-footer bg-light">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={cerrarBoleta}
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => window.print()}
                >
                  <i className="bi bi-printer me-2"></i>
                  Imprimir detalle
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListadoOrdenes;