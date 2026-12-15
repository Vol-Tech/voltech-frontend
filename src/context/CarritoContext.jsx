import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { obtenerCarrito, agregarItemCarrito, cambiarCantidadItem, eliminarItemCarrito, vaciarCarrito as vaciarCarritoApi,} from '../services/api';

const CarritoContext = createContext(null);

const leerCarritoLocal = () => {
  try {
    const guardado =
      localStorage.getItem('voltech_carrito') ||
      localStorage.getItem('carrito');

    const datos = guardado ? JSON.parse(guardado) : [];
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
};

const guardarCarritoLocal = (items) => {
  const datos = JSON.stringify(items);
  localStorage.setItem('voltech_carrito', datos);
  localStorage.setItem('carrito', datos);
};

const adaptarCarritoServidor = (respuesta) =>
  respuesta.items.map((item) => ({
    id: item.productoId,       
    carritoItemId: item.id,    
    nombre: item.nombre,
    precio: item.precio,
    imagen_url: item.imagenUrl,
    cantidad: item.cantidad,
  }));

export function CarritoProvider({ children }) {
  const { user, loading } = useAuth();
  const usuarioId = Number(user?.id) || null;

  const [carritoInvitado, setCarritoInvitado] = useState(leerCarritoLocal);
  const [carritoUsuario, setCarritoUsuario] = useState([]);
  const [cargandoCarrito, setCargandoCarrito] = useState(false);

  // carrito cuando no se inicia sesion
  useEffect(() => {
    guardarCarritoLocal(carritoInvitado);
  }, [carritoInvitado]);

  useEffect(() => {
    if (loading) return;

    if (!usuarioId) {
      setCarritoUsuario([]);
      setCargandoCarrito(false);
      return;
    }

    let activo = true;
    setCarritoUsuario([]);
    setCargandoCarrito(true);

    const cargarCarrito = async () => {
      let pendientes = leerCarritoLocal();

      try {
        for (const item of [...pendientes]) {
          await agregarItemCarrito(
            usuarioId,
            Number(item.id),
            Number(item.cantidad) || 1
          );

          // Se borra localmente solo después de que el POST funcionó.
          pendientes = pendientes.filter(
            (otro) => Number(otro.id) !== Number(item.id)
          );
          guardarCarritoLocal(pendientes);

          if (!activo) return;
          setCarritoInvitado(pendientes);
        }
      } catch (error) {
        if (activo) {
          alert(`No se pudo pasar el carrito de invitado: ${error.message}`);
        }
      }

      try {
        const respuesta = await obtenerCarrito(usuarioId);
        if (activo) {
          setCarritoUsuario(adaptarCarritoServidor(respuesta));
        }
      } catch (error) {
        if (activo) alert(`No se pudo cargar el carrito: ${error.message}`);
      } finally {
        if (activo) setCargandoCarrito(false);
      }
    };

    cargarCarrito();

    return () => {
      activo = false;
    };
  }, [usuarioId, loading]);

  const actualizarServidor = async (operacion) => {
    if (cargandoCarrito) {
      alert('Espera a que termine de cargar el carrito');
      return;
    }

    try {
      const respuesta = await operacion();
      setCarritoUsuario(adaptarCarritoServidor(respuesta));
    } catch (error) {
      alert(error.message);
    }
  };

  const agregarAlCarrito = async (producto, cantidad = 1) => {
    if (!usuarioId) {
      setCarritoInvitado((prev) => {
        const existe = prev.find(
          (item) => Number(item.id) === Number(producto.id)
        );

        if (existe) {
          return prev.map((item) =>
            Number(item.id) === Number(producto.id)
              ? { ...item, cantidad: (item.cantidad || 1) + cantidad }
              : item
          );
        }

        return [...prev, { ...producto, cantidad }];
      });
      return;
    }

    await actualizarServidor(() =>
      agregarItemCarrito(usuarioId, producto.id, cantidad)
    );
  };

  const eliminarDelCarrito = async (id) => {
    if (!usuarioId) {
      setCarritoInvitado((prev) =>
        prev.filter((item) => Number(item.id) !== Number(id))
      );
      return;
    }

    const item = carritoUsuario.find(
      (producto) => Number(producto.id) === Number(id)
    );
    if (!item) return;

    await actualizarServidor(() =>
      eliminarItemCarrito(item.carritoItemId)
    );
  };

  const actualizarCantidad = async (id, nuevaCantidad) => {
    if (nuevaCantidad <= 0) {
      await eliminarDelCarrito(id);
      return;
    }

    if (!usuarioId) {
      setCarritoInvitado((prev) =>
        prev.map((item) =>
          Number(item.id) === Number(id)
            ? { ...item, cantidad: nuevaCantidad }
            : item
        )
      );
      return;
    }

    const item = carritoUsuario.find(
      (producto) => Number(producto.id) === Number(id)
    );
    if (!item) return;

    await actualizarServidor(() =>
      cambiarCantidadItem(item.carritoItemId, nuevaCantidad)
    );
  };

  const vaciarCarrito = async () => {
    if (!usuarioId) {
      setCarritoInvitado([]);
      return;
    }

    if (cargandoCarrito) {
      alert('Espera a que termine de cargar el carrito');
      return;
    }

    try {
      await vaciarCarritoApi(usuarioId);
      setCarritoUsuario([]);
    } catch (error) {
      alert(error.message);
    }
  };

  const carrito = usuarioId ? carritoUsuario : carritoInvitado;

  const totalItems = carrito.reduce(
    (acc, item) => acc + (item.cantidad || 1),
    0
  );

  const totalPrecio = carrito.reduce(
    (acc, item) =>
      acc + (Number(item.precio) || 0) * (item.cantidad || 1),
    0
  );

  const value = {
    agregar: agregarAlCarrito,
    eliminar: eliminarDelCarrito,
    vaciar: vaciarCarrito,
    carrito,
    items: carrito,
    cargandoCarrito,
    agregarAlCarrito,
    agregarProducto: agregarAlCarrito,
    eliminarDelCarrito,
    eliminarProducto: eliminarDelCarrito,
    actualizarCantidad,
    cambiarCantidad: actualizarCantidad,
    vaciarCarrito,
    limpiarCarrito: vaciarCarrito,
    totalItems,
    cantidadTotal: totalItems,
    totalPrecio,
    total: totalPrecio,
  };

  return (
    <CarritoContext.Provider value={value}>
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito() {
  const context = useContext(CarritoContext);

  if (!context) {
    throw new Error('useCarrito debe usarse dentro de un CarritoProvider');
  }

  return context;
}