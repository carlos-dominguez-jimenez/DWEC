const PATRONES = {
  // ^ inicio, \d{2} dos números, - guion, [B-DF-HJ-NP-TV-Z]{3} tres consonantes mayúsculas, $ fin
  codigo: /^\d{2}-[B-DF-HJ-NP-TV-Z]{3}$/,
  // ^ inicio, \d{10} diez dígitos exactos, $ fin
  isbn: /^\d{10}$/,
  // ^ inicio, \d+ uno o más dígitos, \. punto literal (escapado con \), \d{2} dos decimales, $ fin
  multa: /^\d+\.\d{2}$/
};

const contenedor = document.querySelector('#contenedor-catalogo');

// --- 1. Validación del formulario ---
function validar(campo) {
  // Aprovechamos que los IDs siguen el patrón #in-codigo y #msg-codigo para no repetir código
  const input = document.querySelector('#in-' + campo);
  const aviso = document.querySelector('#msg-' + campo);
  
  // PATRONES[campo] accede dinámicamente a PATRONES.codigo, PATRONES.isbn o PATRONES.multa
  // .test() devuelve true si el texto cumple la expresión regular, o false si no
  const correcto = PATRONES[campo].test(input.value);

  // Operador ternario: si es correcto pone una clase, si no, la otra
  input.className = correcto ? 'input-bien' : 'input-mal';
  aviso.textContent = correcto ? '' : 'Formato incorrecto';
}

document.querySelector('#form-libro').addEventListener('submit', e => {
  // ¡OBLIGATORIO! Evita que el formulario recargue la página al enviarse
  e.preventDefault();
  validar('codigo');
  validar('isbn');
  validar('multa');
});

// --- 2. Contador con .reduce() y Renderizado sin Reflows ---
function actualizarContador() {
  // reduce recorre el array acumulando un valor (suma empieza en 0).
  // Si el libro está disponible suma 1; si no, deja suma igual.
  const total = catalogo.reduce((suma, libro) => libro.disponible === true ? suma + 1 : suma, 0);
  document.querySelector('#contador-disponibles').textContent = total;
}

function renderizarCatalogo(listaLibros) {
  // Un DocumentFragment es un contenedor "fantasma" en memoria RAM.
  // Meter elementos aquí NO obliga al navegador a redibujar la pantalla en cada vuelta (evita reflows).
  const fragmento = document.createDocumentFragment();

  listaLibros.forEach(libro => {
    const card = document.createElement('article');
    // Añadimos 'card' y, según los ejemplares, 'stock-bajo' o 'stock-ok'
    card.classList.add('card', libro.ejemplares < 3 ? 'stock-bajo' : 'stock-ok');
    // Si no está disponible, añadimos la clase que le baja la opacidad
    if (!libro.disponible) card.classList.add('inactivo');

    // Guardamos el ISBN en el atributo personalizado data-isbn del botón para saber qué libro es al hacer clic
    card.innerHTML = `
      <h3>${libro.titulo}</h3>
      <p>ISBN: ${libro.isbn}</p>
      <p>Ejemplares: ${libro.ejemplares}</p>
      <p>Páginas: ${libro.paginas}</p>
      <button class="btn-toggle" data-isbn="${libro.isbn}">Cambiar Estado</button>`;

    fragmento.appendChild(card);
  });

  // Volcamos todo el fragmento de golpe en el DOM real (sustituyendo lo que hubiera antes)
  contenedor.replaceChildren(fragmento);
  actualizarContador();
}

// --- 3. Delegación de eventos ---
// En lugar de poner 100 eventos a 100 botones, ponemos 1 solo evento al contenedor padre
contenedor.addEventListener('click', e => {
  // e.target es el elemento exacto donde hiciste clic. .closest() busca si es el botón o está dentro de él
  const boton = e.target.closest('.btn-toggle');
  // Si el usuario hizo clic en el título o en el fondo de la tarjeta (no en el botón), salimos
  if (!boton) return;

  // Buscamos en el array en memoria el objeto libro cuyo isbn coincida con el data-isbn del botón
  const libro = catalogo.find(l => l.isbn === boton.dataset.isbn);
  
  // Invertimos el booleano (si era true pasa a false, si era false pasa a true)
  libro.disponible = !libro.disponible;
  
  // .toggle() pone la clase 'inactivo' si no la tenía, o se la quita si ya la tenía
  boton.closest('.card').classList.toggle('inactivo');
  
  actualizarContador();
  registrarCambio(); // Función definida en el Ejercicio 3
});
