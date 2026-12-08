const visor = document.querySelector('#visor-estado');
let controlador;

// Descargar la flota
document.querySelector('#btn-sincronizar').addEventListener('click', async () => {
    controlador = new AbortController();
    visor.textContent = 'Sincronizando telemetría de flota...';

    try {
        const respuesta = await fetch('flota.json', { signal: controlador.signal });
        if (!respuesta.ok) throw new Error('Error HTTP ' + respuesta.status);

        flota = await respuesta.json();
        visor.textContent = '';
        renderizarFlota(flota);
        AlmacenFlota.guardar('dwec_flota_ev', flota);
    } catch (error) {
        if (error.name === 'AbortError') {
            visor.textContent = 'Sincronización cancelada por el usuario';
        } else {
            visor.textContent = error.message;
        }
    }
});

// Cancelar
document.querySelector('#btn-cancelar-sync').addEventListener('click', () => {
    if (controlador) controlador.abort();
});

// Test de sensores

document.querySelector('#btn-ping-sensores').addEventListener('click', async () => {
    const peticion = fetch('flota.json').then(respuesta => respuesta.json());

    const gps = new Promise(resolve => {setTimeout(() => resolve({ subsistema: 'Módulo GPS', estado: 'OK' }), 600);
});

const pagos = new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error('Fallo en pasarela de pagos')), 300);
});

const resultados = await Promise.allSettled([peticion, gps, pagos]);
const nombres = ['Flota JSON', 'Módulo GPS', 'Pasarela de pagos'];

resultados.forEach((r, i) => {
    if (r.status === 'fulfilled') {
        console.log(`{nombres[i]}: fulfilled`, r.value);
    } else {
        console.log(`${nombres[i]}: rejected - ${r.reason.message}`);
    }
});
});