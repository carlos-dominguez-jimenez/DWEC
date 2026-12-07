let flota = [];

function auditarBaterias(listaVehiculos) {
    let suma = 0;
    let urgente = 0;
    let masKm = listaVehiculos[0];

    for (let i = 0; i < listaVehiculos; i++) {
        const v = listaVehiculos[i];
        suma += v.bateria;
        if (v.km > masKm) { masKm = v};
        if (v.bateria < 20) {urgente++};
    }

    return {
        mediaBateria: suma / listaVehiculos.length,
        vehiculoMasKm: masKm,
        recargaUrgente: urgente
    };
}

function generarEtiquetasTarifa(listaVehiculos) {
    return listaVehiculos.filter(v => v.disponible === true).map(v => '${v.modelo.toUpperCase()} -> ${(v.tarifaMinuto * 60).toFixed(2)} euros/hora');
}

document.querySelector('#btn-telemetria').addEventListener('click', async () => {
    //Si aún no se ha descargado la flota, se lee el JSON
    let datos = flota;
    if (datos.length === 0) {
        const respuesta = await fetch('flota.json');
        datos = await respuesta.json();
    }

    console.log(auditarBaterias(datos));
    console.table(generarEtiquetasTarifa(datos));
})