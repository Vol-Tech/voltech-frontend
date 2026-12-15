const INVENTARIO_URL = '/api/v1/productos';
const CATEGORIAS_URL = '/api/v1/categorias';
const COMUNAS_URL = '/api/v1/comunas';
const USUARIOS_URL = '/api/v1/usuarios';
const CARRITO_URL = '/api/v1/carrito';
const PEDIDOS_URL = '/api/v1/pedidos'

const getAuthHeaders = (hasBody = false) => {
  const headers = {};

  if (hasBody) {
    headers['Content-Type'] = 'application/json';
  }

  const token = localStorage.getItem('voltech_token');
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

const parsearRespuesta = async (respuesta, mensajeError) => {
  const texto = await respuesta.text();
  const resultado = texto
    ? JSON.parse(texto)
    : { exito: true, data: true };

  if (!respuesta.ok || resultado.exito === false) {
    throw new Error(resultado.mensaje || resultado.detail || resultado.message || mensajeError);
  }

  return resultado.data !== undefined ? resultado.data : resultado;
};

const adaptarProducto = (producto) => ({
  ...producto,
  imagen_url: producto.imagenUrl,
  categoria: producto.categoriaNombre?.toLowerCase() ?? '',
});

export const categorias = [
  { id: 'cables', nombre: 'Cables', imagen: '/img/Cable tipo C.png' },
  { id: 'mouse', nombre: 'Mouse', imagen: '/img/Mouse Gamer.png' },
  { id: 'monitores', nombre: 'Monitores', imagen: '/img/Monitor Gamer.png' },
];


export const obtenerComunas = async () => {
  const respuesta = await fetch(COMUNAS_URL);
  const comunas = await parsearRespuesta(respuesta, 'Error al obtener las comunas');

  if (!Array.isArray(comunas)) {
    throw new Error('La API de comunas no devolvio una lista');
  }

  return comunas;
};

// GET de productos
export const obtenerProductos = async () => {
  const respuesta = await fetch(INVENTARIO_URL);
  const datos = await parsearRespuesta(
    respuesta,
    'Error al obtener los productos'
  );

  if (!Array.isArray(datos)) {
    throw new Error('La API de inventario no devolvió una lista');
  }

  return datos.map(adaptarProducto);
};

export const obtenerProductoPorId = async (id) => {
  const respuesta = await fetch(`${INVENTARIO_URL}/${id}`);
  const producto = await parsearRespuesta(
    respuesta,
    `No se encontró el producto con ID ${id}`
  );

  return adaptarProducto(producto);
};

export const obtenerCategorias = async () => {
  const respuesta = await fetch(CATEGORIAS_URL);
  const datos = await parsearRespuesta(respuesta, 'Error al obtener las categorías');

  if (!Array.isArray(datos)) {
    throw new Error('La API de categorías no devolvió una lista');
  }

  return datos;
};

export const crearProd = async (nuevoProducto) => {
  const respuesta = await fetch(INVENTARIO_URL, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(nuevoProducto),
  });

  return parsearRespuesta(respuesta, 'Error al crear el producto');
};

export const actualizarProducto = async (id, datosActualizados) => {
  const respuesta = await fetch(`${INVENTARIO_URL}/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(datosActualizados),
  });

  return parsearRespuesta(
    respuesta,
    `Error al actualizar el producto ${id}`
  );
};

export const borrarProducto = async (id) => {
  const respuesta = await fetch(`${INVENTARIO_URL}/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  return parsearRespuesta(
    respuesta,
    `Error al eliminar el producto ${id}`
  );
};

export const obtenerTodoUsuarios = async () => {
  const respuesta = await fetch(USUARIOS_URL, {
    headers: getAuthHeaders(),
  });

  return parsearRespuesta(respuesta, 'Error al obtener los usuarios');
};

export const obtenerIdUsuario = async (id) => {
  const respuesta = await fetch(`${USUARIOS_URL}/${id}`, {
    headers: getAuthHeaders(),
  });

  return parsearRespuesta(respuesta, 'Error al obtener el usuario');
};

export const obtenerEstadisticasUsuarios = async () => {
  const respuesta = await fetch(`${USUARIOS_URL}/estadisticas`, {
    headers: getAuthHeaders(),
  });

  if (respuesta.status === 401) {
    throw new Error('Tu sesión venció o no es válida. Cierra sesión e inicia de nuevo.');
  }
  if (respuesta.status === 403) {
    throw new Error('Tu usuario no tiene permiso para ver estas estadísticas.');
  }

  return parsearRespuesta(respuesta, 'Error al obtener estadísticas');
};

export const crearUsuarioAdmin = async (usuario, rol) => {
  const respuesta = await fetch(`${USUARIOS_URL}/administracion`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ usuario, rol }),
  });

  return parsearRespuesta(respuesta, 'Error al crear el usuario');
};

export const actualizarUsuarioAdmin = async (id, datos) => {
  const respuesta = await fetch(`${USUARIOS_URL}/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(datos),
  });

  return parsearRespuesta(respuesta, 'Error al actualizar el usuario');
};

export const actualizarRolUsuario = async (id, rol) => {
  const respuesta = await fetch(`${USUARIOS_URL}/${id}/rol`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ rol }),
  });

  return parsearRespuesta(respuesta, 'Error al actualizar el rol');
};

export const creacionUsuario = async (nuevoUsuario) => {
  const respuesta = await fetch('/api/v1/usuarios', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(nuevoUsuario),
  });

  return parsearRespuesta(respuesta, 'Error al crear el usuario');
};


export const iniciarSesionUsuario = async (email, contraseña) => {
  const respuesta = await fetch('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, contraseña }),
  });

  return parsearRespuesta(respuesta, 'Correo o contraseña incorrectos');
};

export const actualizarDireccionDeUsuario = async (id, datosDireccion) => {
  const respuesta = await fetch(
    `${USUARIOS_URL}/${id}/direccion`,
    {
      method: 'PUT',
      headers: getAuthHeaders(true),
      body: JSON.stringify(datosDireccion),
    }
  );

  return parsearRespuesta(
    respuesta,
    'Error al actualizar la dirección'
  );
};

export const crearPago = async (items) => {
  const respuesta = await fetch('/api/v1/pago/preferencia', {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ items }),
  });

  return parsearRespuesta(respuesta, 'Error al crear el pago con Mercado Pago');
};

export const obtenerCarrito = async (usuarioId) => {
  const respuesta = await fetch(`${CARRITO_URL}/usuario/${usuarioId}`, {
    headers: getAuthHeaders(),
  });

  return parsearRespuesta(respuesta, 'No se pudo cargar el carrito');
};

export const agregarItemCarrito = async (usuarioId, productoId, cantidad) => {
  const respuesta = await fetch(CARRITO_URL, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ usuarioId, productoId, cantidad }),
  });

  return parsearRespuesta(respuesta, 'No se pudo añadir el producto al carrito');
};

export const cambiarCantidadItem = async (itemId, cantidad) => {
  const respuesta = await fetch(`${CARRITO_URL}/${itemId}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ cantidad }),
  });
  return parsearRespuesta(respuesta, 'No se pudo cambiar la cantidad');
};

export const eliminarItemCarrito = async (itemId) => {
  const respuesta = await fetch(`${CARRITO_URL}/${itemId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return parsearRespuesta(respuesta, 'No se pudo eliminar el producto');
};

export const vaciarCarrito = async (usuarioId) => {
  const respuesta = await fetch(`${CARRITO_URL}/usuario/${usuarioId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return parsearRespuesta(respuesta, 'No se pudo vaciar el carrito');
};

export const crearPedido = async (datosPedido) => {
  const respuesta = await fetch(PEDIDOS_URL, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(datosPedido),
  });

  return parsearRespuesta(respuesta, 'No se pudo crear el pedido');
};

export const obtenerPedidos = async () => {
  const respuesta = await fetch(PEDIDOS_URL, {
    headers: getAuthHeaders(),
  });

  return parsearRespuesta(respuesta, 'No se pudieron cargar los pedidos');
};