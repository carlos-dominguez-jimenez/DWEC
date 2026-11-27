import { IncidenciasService } from './services/incidenciasService.js';
import { configurarInterceptores, esCancelacion } from './services/api.js';
import {
  pintarIncidencias, pintarLoading, pintarError, pintarMetricas,
  aplicarDestacada, aplicarPrioridad, eliminarTarjeta, descargarInforme
} from './ui/renderIncidencias.js';

const grid = document.querySelector('#grid');
const form = document.querySelector('#formIncidencia');
const btnCrear = document.querySelector('#btnCrear');
const inputBuscar = document.querySelector('#inputBuscar');
const filtroEstado = document.querySelector('#filtroEstado');
const filtroCategoria = document.querySelector('#filtroCategoria');
const panelMetricas = document.querySelector('#metricas');
const formatoExport = document.querySelector('#formatoExport');
const btnExportar = document.querySelector('#btnExportar');

let controladorBusqueda = null;
let listaActual = []; // última lista cargada (la que se exporta)

// Seguridad: el token vive en sessionStorage/localStorage; api.js solo recibe callbacks
configurarInterceptores({
  obtenerToken: () => sessionStorage.getItem('token') || localStorage.getItem('token'),
  alExpirarSesion: () => {
    sessionStorage.removeItem('token');
    localStorage.removeItem('token');
    window.location.href = 'login.html';
  }
});

// Utilidad Debounce
function debounce(fn, espera = 350) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), espera);
  };
}

const filtrosActuales = () => ({
  estado: filtroEstado.value,
  categoria: filtroCategoria.value,
  texto: inputBuscar.value.trim()
});

// Carga principal: 4 estados + cancelación de la petición anterior
async function cargarYRenderizar() {
  if (controladorBusqueda) controladorBusqueda.abort();
  controladorBusqueda = new AbortController();

  pintarLoading(grid);

  try {
    const datos = await IncidenciasService.listar(filtrosActuales(), controladorBusqueda.signal);
    listaActual = datos;
    pintarIncidencias(grid, datos);
  } catch (err) {
    if (esCancelacion(err)) return; // cancelación intencionada
    listaActual = [];
    pintarError(grid, err.message);
  }
}

// Métricas en paralelo: si falla una, la otra se muestra igualmente
async function cargarMetricas() {
  const [resLista, resServicio] = await Promise.allSettled([
    IncidenciasService.listar(),
    IncidenciasService.estadoServicio()
  ]);

  const lista = resLista.status === 'fulfilled' ? resLista.value : null;
  pintarMetricas(panelMetricas, {
    total: lista?.length ?? null,
    abiertas: lista ? lista.filter(i => i.estado === 'abierta').length : null,
    cerradas: lista ? lista.filter(i => i.estado === 'cerrada').length : null,
    servicio: resServicio.status === 'fulfilled' ? resServicio.value.estado : 'no disponible'
  });
}

const refrescarTodo = () => Promise.all([cargarYRenderizar(), cargarMetricas()]);

// 1. Alta de incidencia
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  btnCrear.disabled = true;
  btnCrear.textContent = 'Guardando...';

  try {
    await IncidenciasService.crear(new FormData(form));
    form.reset();
    await refrescarTodo();
  } catch (err) {
    alert(err.message);
  } finally {
    btnCrear.disabled = false;
    btnCrear.textContent = 'Registrar';
  }
});

// 2. Buscador (debounce 350 ms) y filtros combinados
inputBuscar.addEventListener('input', debounce(cargarYRenderizar, 350));
filtroEstado.addEventListener('change', cargarYRenderizar);
filtroCategoria.addEventListener('change', cargarYRenderizar);

// 3. Delegación de eventos en el grid
grid.addEventListener('click', async (e) => {
  const boton = e.target.closest('button[data-accion]');
  if (!boton) return;

  const { accion, id } = boton.dataset;

  try {
    if (accion === 'reintentar') {
      await refrescarTodo();
    } else if (accion === 'cerrar') {
      await IncidenciasService.cerrar(id);
      await refrescarTodo();
    } else if (accion === 'borrar') {
      await IncidenciasService.eliminar(id);
      eliminarTarjeta(grid, id);
      listaActual = listaActual.filter(i => String(i.id) !== id);
      cargarMetricas();
    } else if (accion === 'destacar') {
      const inc = listaActual.find(i => String(i.id) === id);
      await destacarOptimista(id, !inc?.destacada);
    }
  } catch (err) {
    alert(err.message);
  }
});

grid.addEventListener('change', (e) => {
  const select = e.target.closest('select[data-accion="prioridad"]');
  if (select) cambiarPrioridadOptimista(select.dataset.id, select.value, select.dataset.prev);
});

// 4. Optimistic UI con rollback
async function destacarOptimista(id, nuevoValor) {
  aplicarDestacada(grid, id, nuevoValor); // cambio visual inmediato
  try {
    await IncidenciasService.destacar(id, nuevoValor);
    const inc = listaActual.find(i => String(i.id) === id);
    if (inc) inc.destacada = nuevoValor;
  } catch (err) {
    aplicarDestacada(grid, id, !nuevoValor); // rollback
    alert(`No se pudo guardar el cambio, se ha revertido.\n${err.message}`);
  }
}

async function cambiarPrioridadOptimista(id, nueva, anterior) {
  aplicarPrioridad(grid, id, nueva);
  try {
    await IncidenciasService.cambiarPrioridad(id, nueva);
    const inc = listaActual.find(i => String(i.id) === id);
    if (inc) inc.prioridad = nueva;
  } catch (err) {
    aplicarPrioridad(grid, id, anterior); // rollback
    alert(`No se pudo cambiar la prioridad, se ha revertido a "${anterior}".\n${err.message}`);
  }
}

// 5. Exportar informe
btnExportar.addEventListener('click', () => descargarInforme(listaActual, formatoExport.value));

// Arranque inicial
refrescarTodo();
