const PATRONES = {
  codigo: /^JUE-\d{3}$/,
  precio: /^\d+\.\d{2}$/
};

const contenedor = document.querySelector('#contenedor-juegos');

function validarCampo(campo) {
  const input = document.querySelector('#in-' + campo);
  const aviso = document.querySelector('#msg-' + campo);
  const ok = PATRONES[campo].test(input.value);

  input.className = ok ? 'input-bien' : 'input-mal';
  aviso.textContent = ok ? '' : 'Formato incorrecto';
}

document.querySelector('#form-juego').addEventListener('submit', e => {
  e.preventDefault();
  validarCampo('codigo');
  validarCampo('precio');
});

function actualizarStockTotal() {
  const total = juegos.reduce((suma, j) => suma + j.stock, 0);
  document.querySelector('#total-unidades').textContent = total;
}

function pintarJuegos(listaJuegos) {
  const fragmento = document.createDocumentFragment();

  listaJuegos.forEach(j => {
    const card = document.createElement('div');
    card.classList.add('card');
    if (j.stock === 0) card.classList.add('agotado');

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
}

contenedor.addEventListener('click', e => {
  const boton = e.target.closest('.btn-comprar');
  if (!boton) return;

  const juego = juegos.find(j => j.codigo === boton.dataset.cod);
  if (juego && juego.stock > 0) {
    juego.stock--;
    const card = boton.closest('.card');
    card.querySelector('.txt-stock').textContent = juego.stock;
    if (juego.stock === 0) card.classList.add('agotado');

    actualizarStockTotal();
    guardarEstado();
  }
});
