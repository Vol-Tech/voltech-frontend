import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { obtenerEstadisticasUsuarios, obtenerProductos } from '../services/api';
import ListadoProductos from './ListadoProductos';
import ListadoCategorias from './ListadoCategorias';
import ListadoOrdenes from './ListadoOrdenes';
import ListadoUsuarios from './ListadoUsuarios';
import Reportes from './Reportes';

export default function AdminDashboard() {
  const { user, isAdmin, isVendedor, logout } = useAuth();
  const ruta = useLocation().pathname;
  const navigate = useNavigate();
  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState({ total: 0, nuevosEsteMes: 0 });

  let seccion = 'dashboard';
  if (ruta.includes('/ordenes')) seccion = 'ordenes';
  if (ruta.includes('/productos')) seccion = 'productos';
  if (ruta.includes('/categorias')) seccion = 'categorias';
  if (ruta.includes('/usuarios')) seccion = 'usuarios';
  if (ruta.includes('/reportes')) seccion = 'reportes';
  if (ruta.includes('/perfil')) seccion = 'perfil';

  useEffect(() => {
    if (isAdmin && seccion === 'dashboard') {
      obtenerProductos().then(setProductos).catch(console.error);
      obtenerEstadisticasUsuarios().then(setUsuarios).catch(console.error);
    }
  }, [isAdmin, seccion]);

  let stock = 0;
  for (const producto of productos) {
    stock = stock + producto.stock;
  }

  const clase = (nombre) => (seccion === nombre ? 'admin-link activo' : 'admin-link');

  const cerrarSesion = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin-panel">
      <aside className="admin-menu">
        <div className="admin-marca">
          <img src="/img/VolTech Logo - Sin texto.png" alt="Logo VolTech" />
          <span>VolTech</span>
        </div>

        <nav className="admin-links">
          {isAdmin && (
            <Link to="/admin" className={clase('dashboard')}>
              <i className="bi bi-grid"></i> Dashboard
            </Link>
          )}
          <Link to="/admin/ordenes" className={clase('ordenes')}>
            <i className="bi bi-receipt"></i> Órdenes
          </Link>
          <Link to="/admin/productos" className={clase('productos')}>
            <i className="bi bi-box-seam"></i> Productos
          </Link>
          {isAdmin && (
            <>
              <Link to="/admin/categorias" className={clase('categorias')}>
                <i className="bi bi-tags"></i> Categorías
              </Link>
              <Link to="/admin/usuarios" className={clase('usuarios')}>
                <i className="bi bi-people"></i> Usuarios
              </Link>
              <Link to="/admin/reportes" className={clase('reportes')}>
                <i className="bi bi-bar-chart"></i> Reportes
              </Link>
            </>
          )}
          <Link to="/admin/perfil" className={clase('perfil')}>
            <i className="bi bi-person"></i> Perfil
          </Link>
        </nav>

        <Link to="/" className="admin-link">
          <i className="bi bi-shop"></i> Ir a la tienda
        </Link>
        <button type="button" className="admin-link" onClick={cerrarSesion}>
          <i className="bi bi-box-arrow-right"></i> Cerrar sesión
        </button>
      </aside>

      <div className="admin-principal">
        <div className="admin-barra">
          <strong>{isAdmin ? 'Panel de administración' : 'Panel de vendedor'}</strong>
          <span className="badge bg-primary">{user.rol}</span>
        </div>

        <main className="admin-contenido">
          {isAdmin && seccion === 'dashboard' && (
            <>
              <h2 className="fw-bold mb-3">Resumen</h2>
              <div className="admin-grilla">
                <div className="admin-dato">
                  Productos
                  <strong>{productos.length}</strong>
                  <small>{stock} unidades en stock</small>
                </div>
                <div className="admin-dato">
                  Usuarios
                  <strong>{usuarios.total}</strong>
                  <small>{usuarios.nuevosEsteMes} nuevos este mes</small>
                </div>
                <div className="admin-dato">
                  Compras
                  <strong>—</strong>
                  <small>Falta conectar pedidos</small>
                </div>
              </div>
            </>
          )}

          {seccion === 'productos' && <ListadoProductos soloLectura={isVendedor} />}
          {seccion === 'ordenes' && <ListadoOrdenes soloLectura={isVendedor} />}
          {isAdmin && seccion === 'categorias' && <ListadoCategorias />}
          {isAdmin && seccion === 'usuarios' && <ListadoUsuarios />}
          {isAdmin && seccion === 'reportes' && <Reportes />}

          {seccion === 'perfil' && (
            <div className="admin-dato">
              <h2 className="fw-bold">{user.nombre}</h2>
              <p>Correo: {user.email}</p>
              <p className="mb-0">Rol: {user.rol}</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}