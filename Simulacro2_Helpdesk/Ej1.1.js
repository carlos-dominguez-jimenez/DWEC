let tickets = [];

function analizarRendimiento(arrayTickets) {
    let totalMinutos = 0;
    let sinResolver = 0;
    let masCaro = arrayTickets[0];

    for (let i = 0; i < arrayTickets.length; i++) {
        const t = arrayTickets[i];
        totalMinutos += t.minutosResolucion;
        if (t.resuelto === false ) { sinResolver++};
        if ((t.minutosResolucion / 60) * t.costeHora > (masCaro.minutoResolucion / 60) * masCaro.costeHora) {
            masCaro = t;
        }
    }

    return { totalMinutos: totalMinutos, ticketMasCaro: masCaro, sinResolver: sinResolver };
}

function formatearTecnicosActivos(arrayTickets) {
    return arrayTickets.filter(t => t.resuelto === false).map(t => `[${t.prioridad.toUpperCase()}] ${t.tecnico.trim().toUpperCase()} - ${(t.minutosResolucion / 60).toFixed(2)}h`);
}

document.querySelector('#btn-metricas').addEventListener('click', async () => {
    let datos= tickets;
    if (datos.length === 0) {
        const respuesta = await fetch('tickets.json');
        datos = await respuesta.json();
    }
    console.table(analizarRendimiento(datos));
    console.table(formatearTecnicosActivos(datos));
});