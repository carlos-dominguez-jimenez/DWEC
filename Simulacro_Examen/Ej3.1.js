const AlmacenFlota = {
    guardar(clave, valor) {
        localStorage.setItem(clave, JSON.stringify(valor));
    },
    obtener(clave) {
        try {
            return JSON.parse(localStorage.getItem(clave));
        } catch (error) {
            console.error('Datos corruptos:', error.message);
            return null;
        }
    }
};

//Se llama cada vez que se cambia el estado de un vehículo
function registrarCambio() {
    AlmacenFlota.guardar('dwec_flota_ev', flota);

    const cambios = Number(sessionStorage.getItem('cambiosSesion')) + 1;
    sessionStorage.setItem('cambiosSesion', cambios);
}

// Al cargar la página se recuperan los datos guardados
document.addEventListener('DOMContentLoaded', () => {
    const guardados = AlmacenFlota.obtener('dwec_flota_ev');
    if (guardados) {
        flota = guardados;
        renderizarFlota(flota);
    }
});