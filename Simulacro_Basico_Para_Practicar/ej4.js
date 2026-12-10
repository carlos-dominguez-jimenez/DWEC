const visor = document.querySelector('#mensaje-estado');
let controlador;

// 1 y 2. Fetch con control HTTP y AbortController
document.querySelector('#btn-cargar').addEventListener('click', async () => {
  // TODO: instancia controlador = new AbortController()
  controlador = new AbortController();
  visor.textContent = 'Cargando...';
  // TODO: pon 'Cargando...' en visor.textContent
  // TODO: dentro de try { ... } catch (error) { ... }:
  //   - haz fetch('juegos.json', { signal: controlador.signal })
  //   - comprueba if (!respuesta.ok) throw new Error('Error HTTP ' + respuesta.status)
  //   - guarda en juegos = await respuesta.json()
  //   - limpia visor, llama a pintarJuegos(juegos) y Almacen.guardar('tienda_retro', juegos)
  //   - en el catch, comprueba si error.name === 'AbortError'
  try {
    const respuesta = await fetch ('juegos.json', { signal: controlador.signal });
    if (!respuesta.ok) throw new Error('Error HTTP ' + respuesta.status);

    juegos = await respuesta.json();
    visor.textContent = '';
    visor.textContent = '';
    pintarJuegos(juegos);
    Almacen.guardar('tienda_retro', juegos);
  } catch (error) {
    if (error.name === 'AbortError') {
      visor.textContent = 'Sincronización cancelada por el usuario';
    } else {
      visor.textContent = error.message;
    }
  }
});

document.querySelector('#btn-cancelar').addEventListener('click', () => {
  // TODO: if (controlador) controlador.abort()
  if (controlador) controlador.abort();
});
