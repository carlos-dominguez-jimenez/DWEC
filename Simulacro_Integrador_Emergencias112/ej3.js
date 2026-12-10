// ============================================================================
// EJERCICIO 3: PERSISTENCIA EN LOCALSTORAGE Y SESIÓN (FUSIÓN MODELOS 1 Y 2)
// ============================================================================

// ----------------------------------------------------------------------------
// PARTE 3.1: Servicio seguro con JSON.stringify, JSON.parse y try...catch
// ----------------------------------------------------------------------------
const AlmacenEmergencias = {
  guardar(clave, valor) {
    // Convertimos el array de objetos a texto JSON porque localStorage solo guarda strings
    localStorage.setItem(clave, JSON.stringify(valor));
  },
  obtener(clave) {
    try {
      // Reconstruimos el array/objeto desde localStorage. Si está corrupto, salta al catch
      return JSON.parse(localStorage.getItem(clave));
    } catch (error) {
      console.error('Datos corruptos en localStorage:', error.message);
      return null;
    }
  }
};

// ----------------------------------------------------------------------------
// PARTE 3.2 y 3.3: Sincronización en localStorage y doble auditoría en sessionStorage
// ----------------------------------------------------------------------------
function registrarCambio() {
  // 1. Guardamos el array 'unidades' actualizado en localStorage (persiste al cerrar navegador)
  AlmacenEmergencias.guardar('dwec_emergencias_112', unidades);

  // 2. Modelo 1: incrementamos en 1 el contador de cambios de la sesión actual
  const cambios = Number(sessionStorage.getItem('cambiosSesion')) + 1;
  sessionStorage.setItem('cambiosSesion', cambios);

  // 3. Modelo 2: guardamos la hora exacta de la última modificación en formato local
  sessionStorage.setItem('ultimaAccion', new Date().toLocaleTimeString());
}

// ----------------------------------------------------------------------------
// PARTE 3.2: Recuperación automática al cargarse el HTML (DOMContentLoaded)
// ----------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const guardados = AlmacenEmergencias.obtener('dwec_emergencias_112');
  if (guardados) {
    unidades = guardados;
    renderizarUnidades(unidades);
  }
});
