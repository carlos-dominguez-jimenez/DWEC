// ============================================================================
// EJERCICIO 4: ASINCRONÍA, FETCH Y CONCURRENCIA TOTAL (FUSIÓN MODELOS 1 Y 2)
// ============================================================================

const visor = document.querySelector('#visor-estado');
// Variable compartida entre descargar y abortar para controlar la petición activa
let controlador;

// ----------------------------------------------------------------------------
// PARTE 4.1 y 4.2: Fetch local, validación HTTP y Cancelación con AbortController
// ----------------------------------------------------------------------------
document.querySelector('#btn-sincronizar').addEventListener('click', async () => {
  controlador = new AbortController();
  visor.textContent = 'Sincronizando unidades médicas con la central 112...';

  try {
    // Pasamos signal al fetch para permitir su cancelación
    const respuesta = await fetch('unidades.json', { signal: controlador.signal });

    // Obligatorio: fetch no entra al catch en errores 404/500 si no lanzamos el Error manualmente
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);

    unidades = await respuesta.json();
    visor.textContent = '';
    renderizarUnidades(unidades);
    AlmacenEmergencias.guardar('dwec_emergencias_112', unidades);

  } catch (error) {
    if (error.name === 'AbortError') {
      visor.textContent = 'Sincronización cancelada por el operador.';
    } else {
      visor.textContent = error.message;
    }
  }
});

document.querySelector('#btn-cancelar-sync').addEventListener('click', () => {
  if (controlador) controlador.abort();
});

// ----------------------------------------------------------------------------
// PARTE 4.3: Concurrencia 1 — Diagnóstico con Promise.allSettled() (Modelo 1)
// ----------------------------------------------------------------------------
document.querySelector('#btn-ping-subsistemas').addEventListener('click', async () => {
  const peticion = fetch('unidades.json').then(r => r.json());

  const radio = new Promise(resolve => {
    setTimeout(() => resolve({ subsistema: 'Radio TETRA', estado: 'OK' }), 600);
  });

  const ecg = new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error('Fallo en telemetría ECG')), 300);
  });

  // Espera a que TODAS terminen (fallen o acierten) y devuelve array con status, value o reason
  const resultados = await Promise.allSettled([peticion, radio, ecg]);
  const nombres = ['Base de Datos Unidades', 'Radio TETRA', 'Telemetría ECG'];

  resultados.forEach((r, i) => {
    if (r.status === 'fulfilled') {
      console.log(`${nombres[i]}: fulfilled`, r.value);
    } else {
      console.log(`${nombres[i]}: rejected - ${r.reason.message}`);
    }
  });
});

// ----------------------------------------------------------------------------
// PARTE 4.4: Concurrencia 2 — Redundancia con Promise.any() (Modelo 2)
// ----------------------------------------------------------------------------
document.querySelector('#btn-hospital-rapido').addEventListener('click', async () => {
  const hospitalNorte = Promise.reject(new Error('Servidor Hospital Norte caído'));
  const hospitalSur = new Promise(resolve => setTimeout(() => resolve('Conectado a Hospital Sur (850ms)'), 850));
  const hospitalCentro = new Promise(resolve => setTimeout(() => resolve('Conectado a Hospital Centro (350ms)'), 350));

  try {
    // Devuelve la PRIMERA promesa que tenga éxito (ignora los rechazos mientras alguna acierte)
    const respuestaRapida = await Promise.any([hospitalNorte, hospitalSur, hospitalCentro]);
    visor.textContent = respuestaRapida;
  } catch (error) {
    // Solo entra aquí si TODAS fallan, lanzando un AggregateError
    visor.textContent = `Fallo total de servidores hospitalarios (${error.name})`;
  }
});
