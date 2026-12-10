// Array compartido en memoria para los 4 archivos
let pedidos = [];

function analizarLogistica(arrayPedidos) {
  let totalMinutos = 0;
  let sinEntregar = 0;
  let pedidoMasCaro = arrayPedidos[0];
  let maxCoste = (pedidoMasCaro.minutosEntrega / 60) * pedidoMasCaro.tarifaHora;

  for (let i = 0; i < arrayPedidos.length; i++) {
    const p = arrayPedidos[i];
    totalMinutos += p.minutosEntrega;

    const costeActual = (p.minutosEntrega / 60) * p.tarifaHora;
    if (costeActual > maxCoste) {
      maxCoste = costeActual;
      pedidoMasCaro = p;
    }

    if (p.entregado === false) {
      sinEntregar++;
    }
  }

  return {
    totalMinutos: totalMinutos,
    pedidoMayorCoste: pedidoMasCaro,
    pendientes: sinEntregar
  };
}

function formatearRepartidoresActivos(arrayPedidos) {
  return arrayPedidos
    .filter(p => p.entregado === false)
    .map(p => `[${p.urgencia.toUpperCase()}] ${p.repartidor.trim().toUpperCase()} ${(p.minutosEntrega / 60).toFixed(2)}h`);
}

document.querySelector('#btn-metricas').addEventListener('click', async () => {
  let datos = pedidos;
  if (datos.length === 0) {
    const resp = await fetch('pedidos.json');
    datos = await resp.json();
  }
  console.table(analizarLogistica(datos));
  console.table(formatearRepartidoresActivos(datos));
});
