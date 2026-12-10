const visor = document.querySelector('#visor-estado');
// Declaramos controlador fuera para que tanto el botón de descargar como el de abortar puedan verlo
let controlador;

// --- 1 y 2. Descargar y Cancelar con AbortController ---
document.querySelector('#btn-sincronizar').addEventListener('click', async () => {
  // Creamos un mando a distancia nuevo para esta petición concreta
  controlador = new AbortController();
  visor.textContent = 'Sincronizando catálogo de biblioteca...';

  try {
    // Conectamos el mando a distancia al fetch mediante { signal: controlador.signal }
    const respuesta = await fetch('libros.json', { signal: controlador.signal });
    
    // ¡OJO! fetch NO entra al catch si da un error 404 (archivo no encontrado) o 500.
    // Por eso hay que comprobar respuesta.ok manualmente y lanzar el error nosotros
    if (!respuesta.ok) {
      throw new Error('Error HTTP ' + respuesta.status);
    }

    // Convertimos la respuesta a array de objetos
    catalogo = await respuesta.json();
    
    // Limpiamos el mensaje de carga, pintamos en pantalla y guardamos en localStorage
    visor.textContent = '';
    renderizarCatalogo(catalogo);
    AlmacenBiblioteca.guardar('dwec_biblioteca', catalogo);
    
  } catch (error) {
    // Si el error viene porque pulsamos #btn-cancelar-sync, su nombre es exactamente 'AbortError'
    if (error.name === 'AbortError') {
      visor.textContent = 'Sincronización cancelada por el usuario';
    } else {
      visor.textContent = error.message;
    }
  }
});

document.querySelector('#btn-cancelar-sync').addEventListener('click', () => {
  // Si existe un controlador activo, pulsamos el botón de abortar
  if (controlador) controlador.abort();
});

// --- 3. Concurrencia con Promise.allSettled ---
document.querySelector('#btn-ping-servicios').addEventListener('click', async () => {
  // Promesa 1: fetch encadenado con .then() para que resuelva directamente con los datos JSON
  const peticion = fetch('libros.json').then(respuesta => respuesta.json());

  // Promesa 2: simula un servicio que tarda 600ms y responde bien (resolve)
  const prestamos = new Promise(resolve => {
    setTimeout(() => resolve({ subsistema: 'Módulo Préstamos', estado: 'OK' }), 600);
  });

  // Promesa 3: simula un servicio que tarda 300ms y falla (reject con un objeto Error)
  const multas = new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error('Fallo en pasarela de multas')), 300);
  });

  // Promise.allSettled espera a que TODAS terminen (fallen o acierten) sin detenerse si una falla.
  // Devuelve un array de objetos en el mismo orden en que se pasaron
  const resultados = await Promise.allSettled([peticion, prestamos, multas]);
  const nombres = ['Catálogo JSON', 'Módulo Préstamos', 'Pasarela de multas'];

  resultados.forEach((r, i) => {
    if (r.status === 'fulfilled') {
      console.log(`${nombres[i]}: fulfilled`, r.value);
    } else {
      console.log(`${nombres[i]}: rejected - ${r.reason.message}`);
    }
  });
});
