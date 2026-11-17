//Array enunciado
const viajes = [
  {"clase_pais":"usa","ciudad_h2":"New York,NY","detalle_precio_total":"1,899","detalle_num_noches":7,"precio_noche":275,"ruta_imagen":"./newyork.jpg","pie_imagen":"Puente Brooklyn"},
  {"clase_pais":"paris","ciudad_h2":"Paris,Francia","detalle_precio_total":"1,499","detalle_num_noches":5,"precio_noche":300,"ruta_imagen":"./paris.jpg","pie_imagen":"Notre Dame de Paris"},
  {"clase_pais":"uk","ciudad_h2":"Londres,UK","detalle_precio_total":"2,199","detalle_num_noches":5,"precio_noche":440,"ruta_imagen":"./london.jpg","pie_imagen":"Torre de Londres"}
];

// Etiqueta para mostrar y ocultar la lista
const titulo = document.querySelector('#mostrar');

//GUardamos el ul
let lista = null;

// Apartado A

function crearLista() {
    const ul = document.createElement('ul');

    for (const viaje of viajes) {
        const li = document.createElement('li');
        li.classList.add('viaje', viaje.clase_pais);

        const h2 = document.createElement('h2');
        h2.textContent = viaje.ciudad_h2;

        // Texto precio por noche
        const precioNoche = document.createElement('span');
        precioNoche.classList.add('precio-noche');
        precioNoche.textContent = viaje.precio_noche + '$/noche ';

        const detalle = document.createElement('span');
        detalle.classList.add('detalle');
        detalle.textContent = viaje.detalle_precio_total + '$ por ' + viaje.detalle_num_noches + ' noches';

        // Función botón reserva
        const boton = document.createElement('button');
        boton.classList.add('reserva');
        boton.textContent = 'Resérvalo ya!';

        // Fotos
        const fotos = document.createElement('ul');
        fotos.classList.add('fotos');
        const liFoto = document.createElement('li');
        const img = document.createElement('img');
        img.setAttribute('src', viaje.ruta_imagen);
        const pie = document.createElement('span');
        pie.textContent = viaje.pie_imagen;
        pie.style.display = 'block' // El nombre de la foto pasa a una línea abajo

        liFoto.appendChild(img);
        liFoto.appendChild(pie);
        fotos.appendChild(liFoto);

        // Realizo el li del viaje
        li.appendChild(h2);
        li.appendChild(precioNoche);
        li.appendChild(detalle);
        li.appendChild(boton);
        li.appendChild(fotos);
        ul.appendChild(li);


        // Apartado B

        // Al entrar en la imagen o el pie se añade destacado y al salir se quita
        for (const elemento of [img, pie]) {
            elemento.addEventListener('mouseover', () => {precioNoche.classList.add('destacado');});
            elemento.addEventListener('mouseout', () => {precioNoche.classList.remove('destacado');});
        }

        //Reserva
        boton.addEventListener('click', () => {mostrarFormularioReserva(li, boton);});
    }

    return ul;
    
}

// Apartado C

function mostrarFormularioReserva(li, boton) {
    //Comprobamos que no exista uno
    if (li.querySelector('.form-reserva') !== null) {
        return;
    }


    const caja = document.createElement('div');
    caja.classList.add('form-reserva');   

    const input = document.createElement('input');
    input.setAttribute('type', 'text');
    input.setAttribute('placeholder', 'Tu nombre');

    const aceptar = document.createElement('button');
    aceptar.textContent = 'Aceptar';

    const aviso = document.createElement('span');
    aviso.classList.add('aviso');

    aceptar.addEventListener('click', () => {const nombre = input.value.trim();
        // Comprobamos que el nombre no este vacío
        if (nombre === '') {
            aviso.textContent = 'Escribe tu nombre para continuar';
            return;
        }

        //Guardamos el dato 
        localStorage.setItem('usuario', nombre);

        //Quitamos el formulario y confirmamos
        caja.textContent = 'Reserva guardada a nombre de ' + nombre;
    });

    caja.appendChild(input);
    caja.appendChild(aceptar);
    caja.appendChild(aviso);

    // Lo insertamos después del botón de reservar
    li.insertBefore(caja, boton.nextElementSibling);
}

//Mostrar y ocultar viajes
titulo.addEventListener('click', () => {
    if (lista === null) {
        // Mostrar
        lista = crearLista();
        titulo.parentElement.insertBefore(lista, titulo.nextElementSibling);
        titulo.textContent = 'OCULTAR VIAJES';
    } else {
        // Ocultar
        lista.remove();
        lista = null;
        titulo.textContent = 'MOSTRAR VIAJES';
    }
});
