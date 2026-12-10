// ============================================================================
// EJERCICIO 4: FETCH, CANCELACIÓN Y CONCURRENCIA
// ============================================================================

const logRed = document.querySelector('#log-red');

// Declaramos 'controlador' fuera de las funciones para que tanto el botón de cargar
// como el botón de abortar puedan acceder a la misma instancia de AbortController.
let controlador;

// ----------------------------------------------------------------------------
// PARTE 4.1 y 4.2: Fetch local, control HTTP y Cancelación con AbortController
// ----------------------------------------------------------------------------
document.querySelector('#btn-cargar-pedidos').addEventListener('click', async () => {
  // Creamos un nuevo controlador de cancelación para esta petición concreta
  controlador = new AbortController();

  // Informamos al usuario en pantalla mientras dura la descarga
  logRed.textContent = 'Descargando pedidos de la central...';

  try {
    // Lanzamos la petición fetch pasando { signal: controlador.signal } para poder cortarla si pulsan "Detener Petición"
    const respuesta = await fetch('pedidos.json', { signal: controlador.signal });

    // ¡TRAMPA TÍPICA DE EXAMEN! fetch() NO entra en el catch cuando el servidor responde con error 404 o 500.
    // Solo falla por sí solo si no hay red. Por eso hay que comprobar respuesta.ok manualmente y lanzar el error.
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);

    // Convertimos el cuerpo de la respuesta a array de objetos JSON y lo guardamos en la variable global 'pedidos'
    pedidos = await respuesta.json();

    // Limpiamos el aviso de carga, pintamos la lista en el DOM (ej2.js) y guardamos en localStorage (ej3.js)
    logRed.textContent = '';
    dibujarRuta(pedidos);
    MemoriaLocal.set('logistica_ruta', pedidos);

  } catch (error) {
    // Si el error se produjo porque el usuario pulsó el botón de abortar, error.name vale exactamente 'AbortError'
    if (error.name === 'AbortError') {
      logRed.textContent = 'Descarga detenida por el usuario.';
    } else {
      // Si fue un error 404/500 lanzado por nosotros o un fallo de red, mostramos su mensaje
      logRed.textContent = error.message;
    }
  }
});

// Botón de cancelación: si existe una petición con controlador activo, ejecuta .abort() para cortarla al instante
document.querySelector('#btn-abortar-pedidos').addEventListener('click', () => {
  if (controlador) controlador.abort();
});

// ----------------------------------------------------------------------------
// PARTE 4.3: Redundancia con Promise.any()
// ----------------------------------------------------------------------------
document.querySelector('#btn-almacen-rapido').addEventListener('click', async () => {
  // Promesa 1: falla inmediatamente (rechaza con un Error)
  const almacenNorte = Promise.reject(new Error('Almacén Norte sin conexión'));

  // Promesa 2: tarda 850 ms en responder con éxito (resolve)
  const almacenSur = new Promise(resolve => {
    setTimeout(() => resolve('Conectado a Almacén Sur (850ms)'), 850);
  });

  // Promesa 3: tarda 350 ms en responder con éxito (resolve) -> es la más rápida que acierta
  const almacenCentro = new Promise(resolve => {
    setTimeout(() => resolve('Conectado a Almacén Centro (350ms)'), 350);
  });

  try {
    // Promise.any() lanza las 3 promesas a la vez, IGNORA las que fallan (almacenNorte)
    // y devuelve el resultado de la PRIMERA que se resuelva con éxito (almacenCentro a los 350ms).
    const masRapido = await Promise.any([almacenNorte, almacenSur, almacenCentro]);
    logRed.textContent = masRapido;
  } catch (error) {
    // Promise.any() SOLO entra al catch si TODAS las promesas fallan, lanzando un error de tipo 'AggregateError'
    logRed.textContent = `Todos los almacenes fallaron (${error.name})`;
  }
});
