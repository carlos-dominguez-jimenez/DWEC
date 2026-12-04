const PATRONES = {
  matricula: /^\d{4}-[B-DF-HJ-NP-TV-Z]{3}$/, // Opción B
  vin: /^[A-HJ-NPR-Z0-9]{17}$/,             // Opción A
  tarifa: /^\d+\.\d{2}$/                    // Opción C
};

const contenedor = document.querySelector('#contenedor-flota');

// --- Validación del formulario ---
function validar(campo) {
  const input = document.querySelector('#in-' + campo);
  const aviso = document.querySelector('#msg-' + campo);
  const correcto = PATRONES[campo].test(input.value);

  input.className = correcto ? 'input-bien' : 'input-mal';
  aviso.textContent = correcto ? '' : 'Formato incorrecto';
}

document.querySelector('#form-vehiculo').addEventListener('submit', e => {
  e.preventDefault();
  validar('matricula');
  validar('vin');
  validar('tarifa');
});

// --- Pintar las tarjetas ---
function actualizarContador() {
  const total = flota.reduce((suma, v) => v.disponible === true ? suma + 1 : suma, 0);
  document.querySelector('#contador-operativos').textContent = total;
}

function renderizarFlota(listaVehiculos) {
  const fragmento = document.createDocumentFragment();

  listaVehiculos.forEach(v => {
    const card = document.createElement('article');
    card.classList.add('card', v.bateria < 20 ? 'bateria-baja' : 'bateria-ok');
    if (!v.disponible) card.classList.add('inactivo');

    card.innerHTML = `
      <h3>${v.modelo}</h3>
      <p>Matrícula: ${v.matricula}</p>
      <p>Batería: ${v.bateria}%</p>
      <p>Km: ${v.km}</p>
      <button class="btn-toggle" data-mat="${v.matricula}">Cambiar Estado</button>`;

    fragmento.appendChild(card);
  });

  contenedor.replaceChildren(fragmento); // una sola inserción en el DOM
  actualizarContador();
}

// --- Delegación de eventos ---
contenedor.addEventListener('click', e => {
  const boton = e.target.closest('.btn-toggle');
  if (!boton) return;

  const vehiculo = flota.find(v => v.matricula === boton.dataset.mat);
  vehiculo.disponible = !vehiculo.disponible;
  boton.closest('.card').classList.toggle('inactivo');
  actualizarContador();

  registrarCambio(); // está en el ejercicio 3
});
