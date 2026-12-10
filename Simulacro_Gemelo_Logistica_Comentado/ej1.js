// ============================================================================
// EJERCICIO 1: LÓGICA PURA Y PROCESAMIENTO DE DATOS
// ============================================================================

// Creamos esta variable global arriba del todo y fuera de cualquier función.
// ¿POR QUÉ? Porque los 4 archivos .js se cargan en el mismo index.html y comparten
// el espacio global. Así, lo que descargue ej4.js aquí dentro lo podrán leer ej2.js y ej3.js.
let pedidos = [];

// ----------------------------------------------------------------------------
// PARTE 1.1: Bucle tradicional (PROHIBIDO usar .reduce() o .forEach() aquí)
// ----------------------------------------------------------------------------
function analizarLogistica(arrayPedidos) {
  // Acumulador para sumar los minutos de todos los pedidos
  let totalMinutos = 0;
  // Contador para ir sumando cuántos pedidos tienen entregado === false
  let sinEntregar = 0;
  // Suponemos de partida que el primer pedido (índice 0) es el más caro para tener con qué comparar
  let pedidoMasCaro = arrayPedidos[0];
  // Calculamos su coste económico según la fórmula del enunciado: (minutos / 60) * tarifaHora
  let maxCoste = (pedidoMasCaro.minutosEntrega / 60) * pedidoMasCaro.tarifaHora;

  // Recorremos el array índice por índice con un bucle for clásico como exige el enunciado
  for (let i = 0; i < arrayPedidos.length; i++) {
    // Guardamos el objeto pedido de la vuelta actual en 'p' para que el código sea más corto y legible
    const p = arrayPedidos[i];

    // Sumamos los minutos de este pedido al total acumulado
    totalMinutos += p.minutosEntrega;

    // Calculamos cuánto cuesta este pedido concreto
    const costeActual = (p.minutosEntrega / 60) * p.tarifaHora;
    // Si supera el máximo que teníamos guardado, actualizamos tanto el máximo como el objeto ganador
    if (costeActual > maxCoste) {
      maxCoste = costeActual;
      pedidoMasCaro = p;
    }

    // Si el pedido sigue pendiente (entregado es false), incrementamos nuestro contador en 1
    if (p.entregado === false) {
      sinEntregar++;
    }
  }

  // Devolvemos un objeto literal con las 3 propiedades exactas que pide el enunciado
  return {
    totalMinutos: totalMinutos,
    pedidoMayorCoste: pedidoMasCaro,
    pendientes: sinEntregar
  };
}

// ----------------------------------------------------------------------------
// PARTE 1.2: Transformación funcional encadenando .filter() y .map()
// ----------------------------------------------------------------------------
function formatearRepartidoresActivos(arrayPedidos) {
  return arrayPedidos
    // 1º: .filter() crea un nuevo array dejando pasar SOLO los pedidos donde entregado sea false
    .filter(p => p.entregado === false)
    // 2º: .map() transforma cada objeto filtrado en un string con el formato exacto pedido:
    // - p.urgencia.toUpperCase() -> pasa "express" a "EXPRESS"
    // - p.repartidor.trim() -> quita los espacios en blanco sucios al inicio y al final (" laura gomez" -> "laura gomez")
    // - .toUpperCase() -> lo pasa a "LAURA GOMEZ"
    // - (p.minutosEntrega / 60).toFixed(2) -> convierte minutos a horas y redondea siempre a 2 decimales ("0.42")
    .map(p => `[${p.urgencia.toUpperCase()}] ${p.repartidor.trim().toUpperCase()} ${(p.minutosEntrega / 60).toFixed(2)}h`);
}

// ----------------------------------------------------------------------------
// PARTE 1.3: Botón de prueba en consola
// ----------------------------------------------------------------------------
document.querySelector('#btn-metricas').addEventListener('click', async () => {
  // Cogemos los datos de nuestra variable global 'pedidos'
  let datos = pedidos;

  // SALVAVIDAS: Si el usuario pulsa este botón ANTES de haber pulsado "Cargar JSON" en el Ej4,
  // 'pedidos' estará vacío (length === 0). Si pasara eso, 'arrayPedidos[0]' daría undefined y fallaría.
  // Por eso, si está vacío, hacemos un fetch rápido al JSON para asegurarnos de tener datos.
  if (datos.length === 0) {
    const resp = await fetch('pedidos.json');
    datos = await resp.json();
  }

  // Mostramos ambos resultados en consola en formato tabla como pide el enunciado
  console.table(analizarLogistica(datos));
  console.table(formatearRepartidoresActivos(datos));
});
