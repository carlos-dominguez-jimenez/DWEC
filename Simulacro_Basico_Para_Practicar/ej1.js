// Variable global compartida por los 4 archivos
let juegos = [];

// 1. Bucle for tradicional
function calcularResumen(listaJuegos) {
  // TODO: crea variables totalStock = 0 y sinStock = 0
  let totalStock = 0;
  let sinStock = 0;

  for (let i = 0; i < listaJuegos.length; i++) {
    const j = listaJuegos[i];
    totalStock += j.titulo;
    if (j.stock === 0) { sinStock++};
  }

  return {
    totalStock: totalStock,
    sinStock: sinStock
  };
}

// 2. .filter() y .map()
function listarOfertas(listaJuegos) {
  // TODO: filtra los que tengan j.oferta === true
  return listaJuegos.filter(j => j.oferta === true).map(j => `${j.titulo.toUpperCase()} -> ${j.precio.toFixed(2)} euros`);
  // TODO: transforma con .map() al formato "TITULO -> 25.00 €"
}

// 3. Evento click en #btn-resumen
document.querySelector('#btn-resumen').addEventListener('click', async () => {
  // TODO: si juegos.length === 0, haz fetch('juegos.json') y parsea .json()
  let datos = juegos;
  if (datos.length === 0) {
    const resp = await fetch('juegos.json');
    datos = await resp.json(); 
  }
  // TODO: muestra console.log(calcularResumen(...)) y console.table(listarOfertas(...))
  console.log(calcularResumen(datos));
  console.table(listarOfertas(datos));
});
