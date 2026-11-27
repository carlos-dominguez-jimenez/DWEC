// Capa de vista: solo HTML/DOM, cero red.
const PRIORIDADES = ['Baja', 'Media', 'Alta'];

export function pintarLoading(contenedor) {
  contenedor.innerHTML = Array.from({ length: 3 }, () => `
    <article class="card skeleton">
      <div class="sk sk-badge"></div>
      <div class="sk sk-title"></div>
      <div class="sk sk-line"></div>
    </article>`).join('');
}

export function pintarError(contenedor, mensaje) {
  contenedor.innerHTML = `
    <div class="estado-msg" style="color: #b91c1c; border-color: #fca5a5;">
      ❌ ${mensaje} <br><br>
      <button data-accion="reintentar">🔄 Reintentar</button>
    </div>
  `;
}

export function pintarIncidencias(contenedor, lista) {
  // Estado Empty
  if (!lista.length) {
    contenedor.innerHTML = `<div class="estado-msg">📭 No hay incidencias que mostrar.</div>`;
    return;
  }

  // Estado Success
  contenedor.innerHTML = lista.map(inc => `
    <article class="card ${inc.estado === 'cerrada' ? 'cerrada' : ''} ${inc.destacada ? 'destacada' : ''}" data-id="${inc.id}">
      <span class="badge">${inc.categoria}</span>
      <h4>${inc.titulo}</h4>
      <p><small>Estado: <strong>${inc.estado.toUpperCase()}</strong></small></p>
      <p><small>Prioridad:
        <select data-accion="prioridad" data-id="${inc.id}" data-prev="${inc.prioridad || 'Media'}">
          ${PRIORIDADES.map(p => `<option value="${p}" ${p === (inc.prioridad || 'Media') ? 'selected' : ''}>${p}</option>`).join('')}
        </select>
      </small></p>
      ${inc.adjunto ? `<p><small>📎 Adjunto: ${inc.adjunto}</small></p>` : ''}
      <div class="acciones">
        ${inc.estado !== 'cerrada'
          ? `<button class="btn-cerrar" data-accion="cerrar" data-id="${inc.id}">✔ Cerrar</button>`
          : ''}
        <button data-accion="destacar" data-id="${inc.id}">${inc.destacada ? '⭐' : '☆'}</button>
        <button class="btn-borrar" data-accion="borrar" data-id="${inc.id}">🗑️</button>
      </div>
    </article>
  `).join('');
}

// ---- Optimistic UI: cambios puntuales sobre una tarjeta ----
const tarjeta = (contenedor, id) => contenedor.querySelector(`.card[data-id="${id}"]`);

export function aplicarDestacada(contenedor, id, destacada) {
  const card = tarjeta(contenedor, id);
  if (!card) return;
  card.classList.toggle('destacada', destacada);
  card.querySelector('[data-accion="destacar"]').textContent = destacada ? '⭐' : '☆';
}

export function aplicarPrioridad(contenedor, id, prioridad) {
  const select = tarjeta(contenedor, id)?.querySelector('[data-accion="prioridad"]');
  if (!select) return;
  select.value = prioridad;
  select.dataset.prev = prioridad;
}

export function eliminarTarjeta(contenedor, id) {
  tarjeta(contenedor, id)?.remove();
  if (!contenedor.querySelector('.card')) {
    contenedor.innerHTML = `<div class="estado-msg">📭 No hay incidencias que mostrar.</div>`;
  }
}

// ---- Panel de métricas ----
export function pintarMetricas(panel, { total, abiertas, cerradas, servicio }) {
  panel.innerHTML = `
    <div class="metrica"><span>Total</span><strong>${total ?? '—'}</strong></div>
    <div class="metrica"><span>Abiertas</span><strong>${abiertas ?? '—'}</strong></div>
    <div class="metrica"><span>Cerradas</span><strong>${cerradas ?? '—'}</strong></div>
    <div class="metrica"><span>Servicio</span><strong>${servicio}</strong></div>`;
}

// ---- Exportación (Blob + URL temporal) ----
const COLUMNAS = ['id', 'titulo', 'categoria', 'estado', 'prioridad', 'destacada', 'adjunto'];

function aCSV(lista) {
  const celda = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const filas = lista.map(inc => COLUMNAS.map(c => celda(inc[c])).join(';'));
  return '﻿' + [COLUMNAS.join(';'), ...filas].join('\r\n');
}

export function descargarInforme(lista, formato) {
  const esCSV = formato === 'csv';
  const contenido = esCSV ? aCSV(lista) : JSON.stringify(lista, null, 2);
  const blob = new Blob([contenido], { type: esCSV ? 'text/csv;charset=utf-8' : 'application/json' });
  const url = URL.createObjectURL(blob);

  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `informe-incidencias.${esCSV ? 'csv' : 'json'}`;
  enlace.click();

  URL.revokeObjectURL(url); // liberar memoria
}
