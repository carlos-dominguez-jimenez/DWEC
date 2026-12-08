const log = document.querySelector('#log-red');
let controlador;

document.querySelector('#btn-cargar-tickets').addEventListener('click', async () => {
    controlador = new AbortController();
    log.textContent = 'Descargando tickets...';

    try {
        const respuesta = await fetch('tickets.json', { signal: controlador.signal });
        if (!respuesta.ok) throw new Error('Error HTTP ' + respuesta.status);
        tickets = await respuesta.json();
        log.textContent = '';
        dibujarCola();
        MemoriaLocal.set('helpdesk_cola', tickets);
    } catch (error) {
        if (error.name === 'AbortError') {
            log.textContent = 'Petición cancelada por el usuario';
        } else {
            log.textContent = error.message;
        }
    }
});

document.querySelector('#btn-abortar-tickets').addEventListener('click', () => {
    if (controlador) controlador.abort();
})

document.querySelector('#btn-servidor-rapido').addEventListener('click', async () => {
    const europa = Promise.reject(new Error('Nodo Europa caído'));

    const america = new Promise(resolve => {
        setTimeout(() => resolve('Conectado a Nodo América (900ms)'), 900);
    });

    const asia = new Promise(resolve => {
        setTimeout(() => resolve('COnectado a Nodo Asia (400ms)'), 400);
    });

    try {
        log.textContent = await Promise.any([europa, america, asia]);
    } catch (error) {
        if (error instanceof AggregateError) {
            log.textContent = 'Todos los nodos han fallado';
        }
    } 
});
