// ============================================================================
// EJERCICIO 2: DOM, EVENTOS Y SELECCIÓN DE REGEX
// ============================================================================

// ----------------------------------------------------------------------------
// PARTE 2.1: Validación de formulario con Expresiones Regulares
// ----------------------------------------------------------------------------
// Seleccionamos las 3 expresiones regulares correctas del banco del enunciado:
const VALIDACIONES = {
  // ^ inicio | PED- texto literal | \d{3} exactamente 3 números | $ fin (Opción B)
  codigo: /^PED-\d{3}$/,
  // ^ inicio | \d{5} exactamente 5 números (ej. 41001) | $ fin (Opción C)
  cp: /^\d{5}$/,
  // ^ inicio | \d{2} dos dígitos | \/ barra inclinada escapada | \d{2} dos dígitos | \/ barra | \d{4} cuatro dígitos | $ fin (Opción E)
  fecha: /^\d{2}\/\d{2}\/\d{4}$/
};

// Guardamos en constantes los elementos del DOM que vamos a usar muchas veces.
// ¿POR QUÉ? Para no obligar al navegador a buscarlos en el HTML cada vez que pintamos o validamos.
const lista = document.querySelector('#lista-pedidos');
const cajaErrores = document.querySelector('#errores-form');

document.querySelector('#form-pedido').addEventListener('submit', e => {
  // ¡OBLIGATORIO! Detiene el envío por defecto del formulario para que no se recargue la página
  e.preventDefault();

  // Array temporal donde iremos metiendo los mensajes de texto de los campos que fallen
  const errores = [];

  // Definimos una lista con los 3 campos y su mensaje de error asociado para recorrerlos limpio sin repetir código
  const campos = [
    { id: 'codigo', mensaje: 'El código debe tener formato PED-000' },
    { id: 'cp',     mensaje: 'El código postal debe tener 5 dígitos numéricos' },
    { id: 'fecha',  mensaje: 'La fecha debe tener formato DD/MM/AAAA' }
  ];

  campos.forEach(c => {
    // Buscamos el input correspondiente (#txt-codigo, #txt-cp o #txt-fecha)
    const input = document.querySelector('#txt-' + c.id);
    // Comprobamos con .test() si el valor escrito cumple su RegEx (devuelve true o false)
    const esValido = VALIDACIONES[c.id].test(input.value);

    // Aplicamos borde verde (.ok-border) si es válido, o borde rojo (.err-border) si falla
    input.className = esValido ? 'ok-border' : 'err-border';

    // Si ha fallado (!esValido), guardamos su mensaje en la lista de errores
    if (!esValido) errores.push(c.mensaje);
  });

  // Unimos todos los errores con un salto de línea HTML (<br>) y los mostramos en #errores-form.
  // Si no hubo ningún error, 'errores' está vacío, así que .join('<br>') devuelve "" y limpia la caja.
  cajaErrores.innerHTML = errores.join('<br>');
});

// ----------------------------------------------------------------------------
// PARTE 2.2 y 2.3: Cálculo con .reduce() y Renderizado optimizado sin reflows
// ----------------------------------------------------------------------------
function actualizarCostePendiente() {
  // .reduce() recorre todo el array 'pedidos' arrastrando un acumulador ('suma') que empieza en 0.
  const costeTotal = pedidos.reduce((suma, p) => {
    // Si el pedido NO está entregado (!p.entregado), sumamos su coste al acumulador; si ya está entregado, dejamos 'suma' igual
    return !p.entregado ? suma + (p.minutosEntrega / 60) * p.tarifaHora : suma;
  }, 0);

  // Actualizamos el texto del <span> en el título formateado a 2 decimales
  document.querySelector('#coste-pendiente').textContent = costeTotal.toFixed(2);
}

function dibujarRuta(arrayPedidos) {
  // Creamos un DocumentFragment: es un contenedor virtual en memoria RAM (fuera del HTML visible).
  // ¿POR QUÉ? Porque si metemos los <li> uno a uno directamente en el <ul>, el navegador recalcula
  // el diseño de la página en cada vuelta (reflow). Con el fragmento hacemos todo en memoria y lo volcamos de una vez.
  const fragmento = document.createDocumentFragment();

  arrayPedidos.forEach(p => {
    // Creamos la etiqueta <li> en memoria
    const li = document.createElement('li');

    // Le añadimos la clase CSS dinámica según su urgencia: 'urg-express', 'urg-urgente', 'urg-normal' o 'urg-baja'
    li.classList.add(`urg-${p.urgencia}`);

    // Si el pedido ya estaba entregado (entregado === true), le añadimos la clase que lo tacha y baja su opacidad
    if (p.entregado === true) li.classList.add('pedido-entregado');

    // Construimos el interior del <li>.
    // Guardamos p.codigo dentro del atributo 'data-cod' del botón para saber exactamente qué pedido es cuando hagan clic.
    li.innerHTML = `
      <span><strong>${p.codigo}</strong> - ${p.repartidor.trim()} (${p.urgencia})</span>
      <button class="btn-entregar" data-cod="${p.codigo}">Entregar</button>
    `;

    // Añadimos este <li> al fragmento en memoria
    fragmento.appendChild(li);
  });

  // ÚNICA OPERACIÓN EN EL DOM: vacía #lista-pedidos y mete todos los <li> de golpe
  lista.replaceChildren(fragmento);

  // Recalculamos el coste pendiente cada vez que pintamos la lista
  actualizarCostePendiente();
}

// ----------------------------------------------------------------------------
// PARTE 2.3: Delegación de eventos en el contenedor padre #lista-pedidos
// ----------------------------------------------------------------------------
// Ponemos UN SOLO evento click en la lista <ul> padre en vez de poner un evento a cada botón.
// ¿POR QUÉ? Ahorra memoria y sigue funcionando aunque borremos y volvamos a pintar los <li> al cargar el JSON.
lista.addEventListener('click', e => {
  // e.target es el elemento exacto donde el usuario hizo clic.
  // .closest('.btn-entregar') comprueba si hizo clic en el botón (o dentro de él). Si hizo clic en el texto, devuelve null.
  const boton = e.target.closest('.btn-entregar');
  if (!boton) return; // Si no pulsó el botón, salimos de la función

  // Buscamos en el array global 'pedidos' el objeto cuyo código coincida con el 'data-cod' del botón pulsado
  const pedido = pedidos.find(p => p.codigo === boton.dataset.cod);

  // Cambiamos su estado en memoria a entregado = true
  pedido.entregado = true;

  // Subimos desde el botón hasta su etiqueta padre <li> y le añadimos la clase visual 'pedido-entregado'
  boton.closest('li').classList.add('pedido-entregado');

  // Actualizamos el contador de dinero pendiente en pantalla (bajará porque este pedido ya está entregado)
  actualizarCostePendiente();

  // Llamamos a la función del Ejercicio 3 para guardar los cambios en localStorage y sessionStorage
  registrarEntrega();
});
