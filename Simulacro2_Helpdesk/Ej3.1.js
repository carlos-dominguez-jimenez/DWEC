const MemoriaLocal = {
    set(clave, valor) {
        localStorage.setItem(clave, JSON.stringify(valor));
    },
    get(clave) {
        try {
            return JSON.parse(localStorage.getItem(clave));
        } catch (error) {
            console.error('Datos corruptos:', error.message);
            return null;
        }
    }
}

function dibujarCola() {
    dibujarTickets(tickets);
}

function registrarCierre() {
    MemoriaLocal.set('helpdesk_cola', tickets);
    sessionStorage.setItem('ultimaAccion', new Date().toLocaleTimeString());
}

document.addEventListener('DOMContentLoaded', () => {
    const guardados = MemoriaLocal.get('helpdesk_cola');
    if (guardados) {
        tickets = guardados;
        dibujarCola();
    }
});