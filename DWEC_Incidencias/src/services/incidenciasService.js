// Capa de red: solo Axios, cero DOM.
import { api } from './api.js';

export const IncidenciasService = {
  // GET con filtros combinados (estado + categoría + texto) mediante `params`
  // y cancelación con AbortSignal. Con json-server v1 la búsqueda de texto es `titulo:contains`.
  async listar({ estado = '', categoria = '', texto = '' } = {}, signal) {
    const params = {};
    if (estado) params.estado = estado;
    if (categoria) params.categoria = categoria;
    if (texto) params['titulo:contains'] = texto;

    const { data } = await api.get('/incidencias', { params, signal });
    return data;
  },

  // POST (json-server solo acepta JSON: se extraen los campos del FormData)
  async crear(formData) {
    const datos = {
      titulo: formData.get('titulo'),
      categoria: formData.get('categoria'),
      estado: 'abierta',
      adjunto: formData.get('archivo')?.name || null
    };
    const { data } = await api.post('/incidencias', datos);
    return data;
  },

  // PATCH genérico: actualización parcial
  async actualizar(id, cambios) {
    const { data } = await api.patch(`/incidencias/${id}`, cambios);
    return data;
  },

  cerrar(id) {
    return this.actualizar(id, { estado: 'cerrada' });
  },

  cambiarPrioridad(id, prioridad) {
    return this.actualizar(id, { prioridad });
  },

  destacar(id, destacada) {
    return this.actualizar(id, { destacada });
  },

  async eliminar(id) {
    await api.delete(`/incidencias/${id}`);
    return true;
  },

  // Endpoint secundario (opcional) para el panel de métricas
  async estadoServicio() {
    const { data } = await api.get('/servicio');
    return data;
  }
};
