// Capa de red: instancia centralizada de Axios e interceptores.
// Sin ninguna referencia al DOM ni al navegador: el token y la redirección
// los aporta main.js mediante callbacks.
import axios from 'https://cdn.jsdelivr.net/npm/axios@1.7.7/+esm';

export const api = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 5000
});

export const esCancelacion = (err) => axios.isCancel(err);

export function configurarInterceptores({ obtenerToken, alExpirarSesion }) {
  // Petición: inyecta Authorization: Bearer <token> en todas las llamadas
  api.interceptors.request.use((config) => {
    const token = obtenerToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // Respuesta: control global del 401 Unauthorized
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) alExpirarSesion();
      return Promise.reject(error);
    }
  );
}
