const AlmacenBiblioteca = {
  guardar(clave, valor) {
    // localStorage SOLO guarda texto (strings). JSON.stringify convierte un array/objeto en texto JSON
    localStorage.setItem(clave, JSON.stringify(valor));
  },
  obtener(clave) {
    try {
      // JSON.parse convierte el texto JSON de vuelta a un array/objeto real de JavaScript.
      // Si el texto en localStorage está corrupto (ej. alguien lo editó mal), JSON.parse lanza un error
      return JSON.parse(localStorage.getItem(clave));
    } catch (error) {
      console.error('Datos corruptos en localStorage:', error.message);
      return null;
    }
  }
};

// Esta función la llama el Ejercicio 2 cada vez que pulsas "Cambiar Estado"
function registrarCambio() {
  // Guardamos el array actualizado en localStorage (persiste aunque cierres el navegador)
  AlmacenBiblioteca.guardar('dwec_biblioteca', catalogo);

  // sessionStorage se borra al cerrar la pestaña.
  // Si aún no existe 'cambiosSesion', getItem devuelve null, y Number(null) es 0. Así que 0 + 1 = 1
  const cambios = Number(sessionStorage.getItem('cambiosSesion')) + 1;
  sessionStorage.setItem('cambiosSesion', cambios);
}

// DOMContentLoaded se dispara en cuanto el HTML ha terminado de cargarse
document.addEventListener('DOMContentLoaded', () => {
  const guardados = AlmacenBiblioteca.obtener('dwec_biblioteca');
  // Si había datos guardados (no es null), los volcamos a nuestra variable global y pintamos las tarjetas
  if (guardados) {
    catalogo = guardados;
    renderizarCatalogo(catalogo);
  }
});
