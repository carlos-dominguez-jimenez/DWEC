const VALIDACIONES = {
  codigo: /^INC-\d{3}$/,                          // Opción B
  ip: /^(\d{1,3}\.){3}\d{1,3}$/,                  // Opción C
  hora: /^([01]\d|2[0-3]):[0-5]\d$/               // Opción A
};

const lista = document.querySelector('#lista-tickets');

// --- Validación ---
document.querySelector('#form-ticket').addEventListener('submit', e => {
  e.preventDefault();
  const errores = [];

  for (const campo in VALIDACIONES) {
    const input = document.querySelector('#txt-' + campo);
    const correcto = VALIDACIONES[campo].test(input.value);
    input.classList.toggle('ok-border', correcto);
    input.classList.toggle('err-border', !correcto);
    if (!correcto) errores.push('Campo ' + campo + ' incorrecto');
  }

  document.querySelector('#errores-form').innerHTML = errores.join('<br>');
});

// --- Pintar tickets ---
function actualizarCoste() {
  const total = tickets.reduce((suma, t) => {
    return !t.resuelto ? suma + (t.minutosResolucion / 60) * t.costeHora : suma;
  }, 0);
  document.querySelector('#coste-pendiente').textContent = total.toFixed(2);
}

function dibujarTickets(arrayTickets) {
  const fragmento = document.createDocumentFragment();

  arrayTickets.forEach(t => {
    const li = document.createElement('li');
    li.classList.add('prio-' + t.prioridad);
    if (t.resuelto === true) li.classList.add('ticket-cerrado');
    li.innerHTML = `<span>${t.codigo} - ${t.tecnico.trim()}</span>
      <button class="btn-cerrar" data-cod="${t.codigo}">Cerrar</button>`;
    fragmento.appendChild(li);
  });

  lista.replaceChildren(fragmento);
  actualizarCoste();
}

// --- Delegación de eventos ---
lista.addEventListener('click', e => {
  const boton = e.target.closest('.btn-cerrar');
  if (!boton) return;

  const ticket = tickets.find(t => t.codigo === boton.dataset.cod);
  ticket.resuelto = true;
  boton.closest('li').classList.add('ticket-cerrado');
  actualizarCoste();

  registrarCierre(); // está en el ejercicio 3
});
