const visor = document.querySelector('#mensaje-estado');
let controlador;

document.querySelector('#btn-cargar').addEventListener('click', async () => {
  controlador = new AbortController();
  visor.textContent = 'Cargando...';

  try {
    const respuesta = await fetch('juegos.json', { signal: controlador.signal });
    if (!respuesta.ok) throw new Error('Error HTTP ' + respuesta.status);

    juegos = await respuesta.json();
    visor.textContent = '';
    pintarJuegos(juegos);
    Almacen.guardar('tienda_retro', juegos);
  } catch (error) {
    if (error.name === 'AbortError') {
      visor.textContent = 'Carga cancelada por el usuario';
    } else {
      visor.textContent = error.message;
    }
  }
});

document.querySelector('#btn-cancelar').addEventListener('click', () => {
  if (controlador) controlador.abort();
});
