const VALIDACIONES = {
  codigo: /^PED-\d{3}$/,             // Opción B
  cp: /^\d{5}$/,                      // Opción C
  fecha: /^\d{2}\/\d{2}\/\d{4}$/  // Opción E
};

const lista = document.querySelector('#lista-pedidos');
const cajaErrores = document.querySelector('#errores-form');

document.querySelector('#form-pedido').addEventListener('submit', e => {
  e.preventDefault();
  const errores = [];

  const campos = [
    { id: 'codigo', mensaje: 'El código debe tener formato PED-000' },
    { id: 'cp',     mensaje: 'El código postal debe tener 5 dígitos numéricos' },
    { id: 'fecha',  mensaje: 'La fecha debe tener formato DD/MM/AAAA' }
  ];

  campos.forEach(c => {
    const input = document.querySelector('#txt-' + c.id);
    const esValido = VALIDACIONES[c.id].test(input.value);

    input.className = esValido ? 'ok-border' : 'err-border';
    if (!esValido) errores.push(c.mensaje);
  });

  cajaErrores.innerHTML = errores.join('<br>');
});

function actualizarCostePendiente() {
  const costeTotal = pedidos.reduce((suma, p) => {
    return !p.entregado ? suma + (p.minutosEntrega / 60) * p.tarifaHora : suma;
  }, 0);

  document.querySelector('#coste-pendiente').textContent = costeTotal.toFixed(2);
}

function dibujarRuta(arrayPedidos) {
  const fragmento = document.createDocumentFragment();

  arrayPedidos.forEach(p => {
    const li = document.createElement('li');
    li.classList.add(`urg-${p.urgencia}`);
    if (p.entregado === true) li.classList.add('pedido-entregado');

    li.innerHTML = `
      <span><strong>${p.codigo}</strong> - ${p.repartidor.trim()} (${p.urgencia})</span>
      <button class="btn-entregar" data-cod="${p.codigo}">Entregar</button>
    `;
    fragmento.appendChild(li);
  });

  lista.replaceChildren(fragmento);
  actualizarCostePendiente();
}

lista.addEventListener('click', e => {
  const boton = e.target.closest('.btn-entregar');
  if (!boton) return;

  const pedido = pedidos.find(p => p.codigo === boton.dataset.cod);
  pedido.entregado = true;
  boton.closest('li').classList.add('pedido-entregado');

  actualizarCostePendiente();
  registrarEntrega();
});
