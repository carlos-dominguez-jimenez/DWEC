// ============================================================================
// EJERCICIO 2: DOM, EVENTOS Y SELECCIÓN DE REGEX (FUSIÓN MODELOS 1 Y 2)
// ============================================================================

// ----------------------------------------------------------------------------
// PARTE 2.1: Validación de formulario con 4 RegEx del banco
// ----------------------------------------------------------------------------
const PATRONES = {
  // Opción C (estilo Modelo 2): prefijo literal AMB- seguido de 3 dígitos exactos
  indicativo: /^AMB-\d{3}$/,
  // Opción B (Modelo 1): 4 dígitos, guion y 3 consonantes mayúsculas (sin vocales)
  matricula: /^\d{4}-[B-DF-HJ-NP-TV-Z]{3}$/,
  // Opción E (Modelo 2): 4 bloques numéricos de 1 a 3 dígitos separados por puntos
  ip: /^(\d{1,3}\.){3}\d{1,3}$/,
  // Opción A (Modelo 2): horas de 00 a 19 ([01]\d) o de 20 a 23 (2[0-3]), dos puntos y minutos 00-59
  hora: /^([01]\d|2[0-3]):[0-5]\d$/
};

// Referencias cacheadas del DOM para no buscarlas repetidamente
const contenedor = document.querySelector('#contenedor-unidades');
const cajaErrores = document.querySelector('#errores-form');

document.querySelector('#form-unidad').addEventListener('submit', e => {
  // Evitamos que el navegador recargue la página al enviar el formulario
  e.preventDefault();

  const listaErrores = []; // Acumulará los errores para el div general (Modelo 2)

  // Configuración de los 4 campos para validarlos en bucle sin repetir código
  const campos = [
    { id: 'indicativo', textoError: 'Indicativo inválido (Ej: AMB-101)' },
    { id: 'matricula',  textoError: 'Matrícula inválida (4 dígitos, guion y 3 consonantes mayúsculas)' },
    { id: 'ip',         textoError: 'IP de centralita inválida (Ej: 192.168.1.10)' },
    { id: 'hora',       textoError: 'Hora de guardia inválida (formato 24h HH:MM)' }
  ];

  campos.forEach(c => {
    const input = document.querySelector('#in-' + c.id);
    const small = document.querySelector('#msg-' + c.id);
    const correcto = PATRONES[c.id].test(input.value);

    // 1. Pintamos borde verde o rojo en el input
    input.className = correcto ? 'input-bien' : 'input-mal';

    // 2. Estilo Modelo 1: escribimos o limpiamos el aviso individual en su <small>
    small.textContent = correcto ? '' : c.textoError;

    // 3. Estilo Modelo 2: si falla, lo añadimos también al array resumen de errores
    if (!correcto) listaErrores.push(c.textoError);
  });

  // Volcamos el resumen acumulado en #errores-form (si todo está bien, queda vacío)
  cajaErrores.innerHTML = listaErrores.join('<br>');
});

// ----------------------------------------------------------------------------
// PARTE 2.3: Doble cálculo con .reduce() (Operativas del Modelo 1 + Coste del Modelo 2)
// ----------------------------------------------------------------------------
function actualizarIndicadores() {
  // 1. Conteo de unidades disponibles === true (Modelo 1)
  const operativas = unidades.reduce((acc, u) => u.disponible === true ? acc + 1 : acc, 0);
  document.querySelector('#contador-operativas').textContent = operativas;

  // 2. Suma económica de las unidades que están en misión (!u.disponible) (Modelo 2)
  const costeMision = unidades.reduce((acc, u) => {
    return !u.disponible ? acc + (u.minutosServicio / 60) * u.costeHora : acc;
  }, 0);
  document.querySelector('#coste-activo').textContent = costeMision.toFixed(2);
}

// ----------------------------------------------------------------------------
// PARTE 2.2: Renderizado optimizado sin reflows con createDocumentFragment()
// ----------------------------------------------------------------------------
function renderizarUnidades(arrayUnidades) {
  // Creamos un fragmento en memoria RAM para hacer una única inserción en el DOM
  const fragmento = document.createDocumentFragment();

  arrayUnidades.forEach(u => {
    const card = document.createElement('article');

    // Añadimos clases fijas y condicionales de ambos modelos:
    // - 'card' (base)
    // - 'combustible-bajo' o 'combustible-ok' (Modelo 1)
    // - `prio-${u.prioridad}` (clase dinámica del Modelo 2)
    card.classList.add(
      'card',
      u.combustible < 20 ? 'combustible-bajo' : 'combustible-ok',
      `prio-${u.prioridad}`
    );

    // Si disponible es false, está en misión: añadimos clase 'en-mision'
    if (!u.disponible) card.classList.add('en-mision');

    // Guardamos el indicativo en data-ind para identificar la unidad al hacer clic
    card.innerHTML = `
      <h3>${u.indicativo} (${u.matricula})</h3>
      <p>Médico: ${u.medico.trim()}</p>
      <p>Prioridad: <strong>${u.prioridad.toUpperCase()}</strong></p>
      <p>Combustible: ${u.combustible}% | Servicio: ${u.minutosServicio} min</p>
      <button class="btn-toggle" data-ind="${u.indicativo}">Cambiar Estado</button>
    `;

    fragmento.appendChild(card);
  });

  // ÚNICA INSERCIÓN EN EL DOM: sustituye el contenido anterior de una sola vez
  contenedor.replaceChildren(fragmento);
  actualizarIndicadores();
}

// ----------------------------------------------------------------------------
// PARTE 2.3: Delegación de eventos en el contenedor padre #contenedor-unidades
// ----------------------------------------------------------------------------
contenedor.addEventListener('click', e => {
  // Comprobamos si el clic ocurrió dentro de un botón con clase .btn-toggle
  const boton = e.target.closest('.btn-toggle');
  if (!boton) return;

  // Buscamos la unidad en el array en memoria usando el atributo data-ind
  const unidad = unidades.find(u => u.indicativo === boton.dataset.ind);

  // Alternamos el booleano disponible (true <-> false)
  unidad.disponible = !unidad.disponible;

  // Alternamos la clase visual 'en-mision' en la tarjeta padre (<article class="card">)
  boton.closest('.card').classList.toggle('en-mision');

  // Actualizamos los dos contadores (.reduce()) y persistimos en Storage (Ej3)
  actualizarIndicadores();
  registrarCambio();
});
