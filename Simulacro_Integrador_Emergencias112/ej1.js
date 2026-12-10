// ============================================================================
// EJERCICIO 1: ALGORITMIA Y PROCESAMIENTO DE DATOS (FUSIÓN MODELOS 1 Y 2)
// ============================================================================

// Variable global compartida por los 4 archivos .js cargados en index.html.
// ¿POR QUÉ? Porque ej4.js descargará los datos aquí, ej2.js los pintará y modificará,
// y ej3.js los guardará y recuperará desde localStorage.
let unidades = [];

// ----------------------------------------------------------------------------
// PARTE 1.1: Bucle for tradicional (PROHIBIDO usar .filter(), .reduce() o .forEach())
// Combina:
// - Media aritmética (Modelo 1: mediaBateria)
// - Máximo de un campo calculado (Modelo 2: coste = (minutos/60) * costeHora)
// - Contador condicional compuesto (Modelo 1 + Modelo 2)
// ----------------------------------------------------------------------------
function auditarFlotaMedica(arrayUnidades) {
  let sumaCombustible = 0; // Acumulador para calcular la media al final
  let alertas = 0;         // Contador de unidades en estado crítico o activo

  // Tomamos el primer elemento como referencia inicial para buscar el máximo coste
  let unidadMasCara = arrayUnidades[0];
  let maxCoste = (unidadMasCara.minutosServicio / 60) * unidadMasCara.costeHora;

  // Recorremos el array con un bucle for clásico como exige el enunciado
  for (let i = 0; i < arrayUnidades.length; i++) {
    const u = arrayUnidades[i]; // Guardamos el objeto actual en 'u' por comodidad

    // 1. Acumulamos el porcentaje de combustible (Modelo 1)
    sumaCombustible += u.combustible;

    // 2. Calculamos el coste económico de esta unidad y comprobamos si supera el récord (Modelo 2)
    const costeActual = (u.minutosServicio / 60) * u.costeHora;
    if (costeActual > maxCoste) {
      maxCoste = costeActual;
      unidadMasCara = u;
    }

    // 3. Contamos si tiene poco combustible (< 20) O si está ocupada en misión (disponible === false)
    if (u.combustible < 20 || u.disponible === false) {
      alertas++;
    }
  }

  // Devolvemos el objeto resumen con las 3 claves exactas pedidas
  return {
    mediaCombustible: sumaCombustible / arrayUnidades.length,
    unidadMayorCoste: unidadMasCara,
    alertaUrgente: alertas
  };
}

// ----------------------------------------------------------------------------
// PARTE 1.2: Encadenamiento funcional con .filter() y .map()
// Combina .trim() y prioridad en mayúsculas (Modelo 2) + tarifa con 2 decimales (Modelo 1)
// ----------------------------------------------------------------------------
function generarParteOperativo(arrayUnidades) {
  return arrayUnidades
    // 1º: Filtramos para quedarnos SOLO con las ambulancias disponibles (disponible === true)
    .filter(u => u.disponible === true)
    // 2º: Transformamos cada objeto filtrado en el string exacto requerido:
    // - u.prioridad.toUpperCase() -> "critica" pasa a "CRITICA"
    // - u.medico.trim().toUpperCase() -> limpia espacios sobrantes del JSON (" dra. marta solis ") y pasa a mayúsculas
    // - u.costeHora.toFixed(2) -> formatea el precio con 2 decimales ("85.00")
    // - (u.minutosServicio / 60).toFixed(2) -> convierte minutos a horas con 2 decimales ("0.75")
    .map(u => `[${u.prioridad.toUpperCase()}] ${u.medico.trim().toUpperCase()} -> ${u.costeHora.toFixed(2)} €/hora (${(u.minutosServicio / 60).toFixed(2)}h)`);
}

// ----------------------------------------------------------------------------
// PARTE 1.3: Ejecución de prueba en consola
// ----------------------------------------------------------------------------
document.querySelector('#btn-auditoria').addEventListener('click', async () => {
  let datos = unidades;

  // SALVAVIDAS: Si el usuario pulsa este botón ANTES de haber descargado el JSON en el Ej4,
  // 'unidades' estará vacío. Lo leemos aquí para evitar que arrayUnidades[0] sea undefined.
  if (datos.length === 0) {
    const resp = await fetch('unidades.json');
    datos = await resp.json();
  }

  console.log('Resumen Auditoría:', auditarFlotaMedica(datos));
  console.table(generarParteOperativo(datos));
});
