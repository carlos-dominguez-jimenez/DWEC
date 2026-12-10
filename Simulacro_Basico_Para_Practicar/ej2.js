// 1. Elige las RegEx del banco (Opción A y Opción B)
const PATRONES = {
  codigo: /^JUE-\d{3}$/, // TODO: pon aquí la RegEx de JUE-000
  precio: /^\d+\.\d{2}$/  // TODO: pon aquí la RegEx de 00.00
};

const contenedor = document.querySelector('#contenedor-juegos');

// TODO: escucha el 'submit' de #form-juego, haz e.preventDefault() y valida #in-codigo e #in-precio
function validar(campo) {
  const input = document.querySelector('#in-' + campo);
  const aviso = document.querySelector('#msg-' + campo);
  const correcto = PATRONES[campo].text(input.value);

  input.className = correcto ? 'input-bien' : 'input-mal';
  aviso.textContent = correcto ? '' : 'Formato incorrecto';
}

document.querySelector('#form-juego').addEventListener('submit', e => {
  e.preventDefault();
  validar('codigo');
  validar('precio');
});

// 2. Actualizar contador con .reduce()
function actualizarStockTotal() {
  // TODO: usa juegos.reduce((suma, j) => suma + j.stock, 0) y píntalo en #total-unidades
  const total = juegos.reduce((totalStock, j) => j.disponible === true ? suma + j.stock : totalStock, 0);
  document.querySelector('#total-unidades').textContent = total;
}

// 3. Pintar tarjetas sin reflows
function pintarJuegos(listaJuegos) {
  // TODO: crea un document.createDocumentFragment()
  const fragmento = document.createDocumentFragment();
  // TODO: recorre listaJuegos, crea un <div class="card">, añade 'agotado' si j.stock === 0
  listaJuegos.forEach(j => {
    const card = document.createElement('article');
    card.classList.add('card', j.stock === 0 ? 'agotado' : 'disponible');
  
  // TODO: incluye <button class="btn-comprar" data-cod="${j.codigo}">Vender 1</button>
  contenedor.addEventListener('click', e => {
  const boton = e.target.closest('.btn-comprar');
  if (!boton) return;
  // TODO: haz contenedor.replaceChildren(fragmento) y llama a actualizarStockTotal()
  card.innerHTML = `
      <h3>${j.titulo}</h3>
      <p>Precio: ${j.precio.toFixed(2)} €</p>
      <p>Stock: <span class="txt-stock">${j.stock}</span></p>
      <button class="btn-comprar" data-cod="${j.codigo}">Vender 1</button>
    `;
    fragmento.appendChild(card);
  });

    contenedor.replaceChildren(fragmento);
    actualizarStockTotal();
  });

  

// 4. Delegación de eventos
contenedor.addEventListener('click', e => {
  // TODO: busca el botón con e.target.closest('.btn-comprar')
  contenedor.addEventListener('click', e => {
    const boton = e.target.closest('.btn-comprar');
    if (!boton) return;
  })
  // TODO: busca el juego en 'juegos' con .find(j => j.codigo === boton.dataset.cod)
  const juego = juegos.find(j => j.codigo === boton.dataset.cod);
  juego.stock = !juego.stock;
  boton.closest('.card').classList.toggle('inactivo');
  actualizarStockTotal();
  guardarEstado();
  // TODO: si juego.stock > 0, réstale 1, actualiza el texto o repinta, llama a actualizarStockTotal() y guardarEstado()
});

}
