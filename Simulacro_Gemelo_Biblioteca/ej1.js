// Variable global compartida entre todos los archivos .js porque todos se cargan en el mismo index.html
let catalogo = [];

function auditarStock(listaLibros) {
  let sumaPaginas = 0;
  let urgentes = 0;
  // Suponemos inicialmente que el primer libro es el más largo para tener con qué comparar
  let libroMasLargo = listaLibros[0];

  // Bucle for tradicional obligado por el enunciado
  for (let i = 0; i < listaLibros.length; i++) {
    const libro = listaLibros[i];
    
    // Acumulamos las páginas para luego calcular la media
    sumaPaginas += libro.paginas;
    
    // Si el libro actual tiene más páginas que el récord guardado, actualizamos el récord
    if (libro.paginas > libroMasLargo.paginas) {
      libroMasLargo = libro;
    }
    
    // Si quedan menos de 3 ejemplares, sumamos 1 al contador de urgentes
    if (libro.ejemplares < 3) {
      urgentes++;
    }
  }

  // Devolvemos un objeto literal con las 3 propiedades pedidas
  return {
    mediaPaginas: sumaPaginas / listaLibros.length,
    libroMasLargo: libroMasLargo,
    reposicionUrgente: urgentes
  };
}

function generarEtiquetasMulta(listaLibros) {
  return listaLibros
    // 1. filter: crea un nuevo array dejando pasar solo los libros donde disponible sea true
    .filter(libro => libro.disponible === true)
    // 2. map: transforma cada objeto libro filtrado en un string con el formato exacto
    .map(libro => `${libro.titulo.toUpperCase()} -> ${(libro.multaDia * 7).toFixed(2)} €/semana`);
}

// Evento click sobre el botón
document.querySelector('#btn-estadisticas').addEventListener('click', async () => {
  let datos = catalogo;
  
  // Si el usuario aún no le ha dado a "Descargar Catálogo" en el Ej4, lo leemos aquí para que funcione
  if (datos.length === 0) {
    const respuesta = await fetch('libros.json');
    datos = await respuesta.json();
  }

  console.log(auditarStock(datos));
  console.table(generarEtiquetasMulta(datos));
});
