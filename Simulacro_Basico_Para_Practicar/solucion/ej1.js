let juegos = [];

function calcularResumen(listaJuegos) {
  let totalStock = 0;
  let sinStock = 0;

  for (let i = 0; i < listaJuegos.length; i++) {
    const j = listaJuegos[i];
    totalStock += j.stock;
    if (j.stock === 0) sinStock++;
  }

  return { totalStock, sinStock };
}

function listarOfertas(listaJuegos) {
  return listaJuegos
    .filter(j => j.oferta === true)
    .map(j => `${j.titulo.toUpperCase()} -> ${j.precio.toFixed(2)} €`);
}

document.querySelector('#btn-resumen').addEventListener('click', async () => {
  let datos = juegos;
  if (datos.length === 0) {
    const resp = await fetch('juegos.json');
    datos = await resp.json();
  }
  console.log(calcularResumen(datos));
  console.table(listarOfertas(datos));
});
