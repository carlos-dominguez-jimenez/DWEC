const Almacen = {
  guardar(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor));
  },
  obtener(clave) {
    try {
      return JSON.parse(localStorage.getItem(clave));
    } catch (error) {
      return null;
    }
  }
};

function guardarEstado() {
  Almacen.guardar('tienda_retro', juegos);
  const ventas = Number(sessionStorage.getItem('ventasSesion')) + 1;
  sessionStorage.setItem('ventasSesion', ventas);
}

document.addEventListener('DOMContentLoaded', () => {
  const guardados = Almacen.obtener('tienda_retro');
  if (guardados) {
    juegos = guardados;
    pintarJuegos(juegos);
  }
});
