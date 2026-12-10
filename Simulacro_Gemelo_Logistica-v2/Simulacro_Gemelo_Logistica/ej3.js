const MemoriaLocal = {
  set(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor));
  },
  get(clave) {
    try {
      return JSON.parse(localStorage.getItem(clave));
    } catch (error) {
      console.error('Error al leer localStorage:', error.message);
      return null;
    }
  }
};

function registrarEntrega() {
  MemoriaLocal.set('logistica_ruta', pedidos);
  sessionStorage.setItem('ultimaEntrega', new Date().toLocaleTimeString());
}

document.addEventListener('DOMContentLoaded', () => {
  const guardados = MemoriaLocal.get('logistica_ruta');
  if (guardados) {
    pedidos = guardados;
    dibujarRuta(pedidos);
  }
});
