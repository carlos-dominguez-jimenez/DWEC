// ============================================================================
// EJERCICIO 3: PERSISTENCIA EN LOCALSTORAGE Y SESIÓN
// ============================================================================

// ----------------------------------------------------------------------------
// PARTE 3.1: Módulo seguro con try...catch
// ----------------------------------------------------------------------------
const MemoriaLocal = {
  set(clave, valor) {
    // localStorage solo sabe guardar cadenas de texto (strings).
    // JSON.stringify() convierte nuestro array de objetos 'pedidos' en un texto con formato JSON.
    localStorage.setItem(clave, JSON.stringify(valor));
  },
  get(clave) {
    // Envolvemos la lectura en try...catch porque si alguien modifica a mano el localStorage
    // en el navegador y deja un texto mal formado, JSON.parse() lanzaría un error que rompería toda la web.
    try {
      // JSON.parse() reconstruye el texto guardado devolviéndolo como un array/objeto real de JavaScript.
      return JSON.parse(localStorage.getItem(clave));
    } catch (error) {
      console.error('Error al leer localStorage (datos corruptos):', error.message);
      return null;
    }
  }
};

// ----------------------------------------------------------------------------
// PARTE 3.2 y 3.3: Guardado al entregar y registro en sessionStorage
// ----------------------------------------------------------------------------
// Esta función la invoca ej2.js cada vez que el usuario pulsa el botón "Entregar"
function registrarEntrega() {
  // Guardamos el array 'pedidos' actualizado en localStorage (persiste aunque cierres el navegador)
  MemoriaLocal.set('logistica_ruta', pedidos);

  // sessionStorage guarda datos solo mientras la pestaña esté abierta.
  // new Date().toLocaleTimeString() obtiene la hora actual formateada (ej: "19:35:12")
  sessionStorage.setItem('ultimaEntrega', new Date().toLocaleTimeString());
}

// ----------------------------------------------------------------------------
// PARTE 3.2: Recuperación automática al cargar la página
// ----------------------------------------------------------------------------
// DOMContentLoaded se dispara automáticamente en cuanto el navegador termina de leer el HTML
document.addEventListener('DOMContentLoaded', () => {
  // Comprobamos si había una ruta guardada previamente en localStorage
  const guardados = MemoriaLocal.get('logistica_ruta');

  // Si 'guardados' no es null (es decir, existen datos previos), los volcamos a nuestra variable global
  // 'pedidos' y llamamos a dibujarRuta() (definida en ej2.js) para pintar las tarjetas sin tener que pulsar "Cargar JSON".
  if (guardados) {
    pedidos = guardados;
    dibujarRuta(pedidos);
  }
});
