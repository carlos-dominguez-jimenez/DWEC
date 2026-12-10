// 1. Objeto Almacen con try...catch
const Almacen = {
  guardar(clave, valor) {
    // TODO: localStorage.setItem(clave, JSON.stringify(valor))
    localStorage.setItem(clave, JSON.stringify(valor));
  },
  obtener(clave) {
    // TODO: try { return JSON.parse(localStorage.getItem(clave)); } catch (e) { return null; }
    try {
      return JSON.parse(localStorage.getItem(clave));
    } catch (error) {
      console.error('Datos corruptos:', error.message);
      return null;
    }
  }
};

// 2. Guardar en localStorage y contar en sessionStorage
function guardarEstado() {
  // TODO: guarda 'juegos' con clave 'tienda_retro'
  Almacen.guardar('tienda retro', juegos);
  // TODO: suma 1 a 'ventasSesion' en sessionStorage
  const cambios = Number(sessionStorage.getItem('ventasSesion')) + 1;
  sessionStorage.setItem('cambiosSesion', cambios);
}

// 3. Recuperar al cargar la página
document.addEventListener('DOMContentLoaded', () => {
  // TODO: obtén 'tienda_retro' de Almacen; si existe, asígnalo a 'juegos' y llama a pintarJuegos(juegos)
  const guardados = AlmacenFlota.obtener('tienda retro');
  if (guardados) {
    juegos = guardados;
    renderizarJuegos(juegos);
  }
});
