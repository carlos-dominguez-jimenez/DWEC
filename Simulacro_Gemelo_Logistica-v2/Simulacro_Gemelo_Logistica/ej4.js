const logRed = document.querySelector('#log-red');
let controlador;

document.querySelector('#btn-cargar-pedidos').addEventListener('click', async () => {
  controlador = new AbortController();
  logRed.textContent = 'Descargando pedidos de la central...';

  try {
    const respuesta = await fetch('pedidos.json', { signal: controlador.signal });
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);

    pedidos = await respuesta.json();
    logRed.textContent = '';
    dibujarRuta(pedidos);
    MemoriaLocal.set('logistica_ruta', pedidos);
  } catch (error) {
    if (error.name === 'AbortError') {
      logRed.textContent = 'Descarga detenida por el usuario.';
    } else {
      logRed.textContent = error.message;
    }
  }
});

document.querySelector('#btn-abortar-pedidos').addEventListener('click', () => {
  if (controlador) controlador.abort();
});

document.querySelector('#btn-almacen-rapido').addEventListener('click', async () => {
  const almacenNorte = Promise.reject(new Error('Almacén Norte sin conexión'));
  const almacenSur = new Promise(resolve => setTimeout(() => resolve('Conectado a Almacén Sur (850ms)'), 850));
  const almacenCentro = new Promise(resolve => setTimeout(() => resolve('Conectado a Almacén Centro (350ms)'), 350));

  try {
    const masRapido = await Promise.any([almacenNorte, almacenSur, almacenCentro]);
    logRed.textContent = masRapido;
  } catch (error) {
    logRed.textContent = `Todos los almacenes fallaron (${error.name})`;
  }
});
