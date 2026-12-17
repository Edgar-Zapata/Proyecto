
/* =========================================
   TINTA & VERSO - INVENTARIO
   AJAX, BÚSQUEDA, FILTROS Y CARRITO
========================================= */

// Elementos de la página

const catalogo = document.getElementById("catalogo");
const busqueda = document.getElementById("busqueda");
const categoria = document.getElementById("categoria");
const mensajeVacio = document.getElementById("mensaje-vacio");

// Variables para controlar las búsquedas

let temporizadorBusqueda = null;
let controladorActual = null;

// =========================================
// NORMALIZAR TEXTO
// =========================================

function normalizar(texto) {
    return String(texto)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

// =========================================
// FORMATO DE PRECIOS
// =========================================

function formatoPrecio(valor) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        maximumFractionDigits: 0
    }).format(valor) + " MXN";
}

// =========================================
// CARGAR CATÁLOGO CON AJAX
// =========================================

async function cargarLibrosAjax() {

    // Cancelar una petición anterior
    // si todavía no termina.
    if (controladorActual) {
        controladorActual.abort();
    }

    const controlador = new AbortController();
    controladorActual = controlador;

    try {

        // Petición AJAX mediante Fetch
        const respuesta = await fetch(
            "data/libros.json",
            {
                signal: controlador.signal,
                cache: "no-store"
            }
        );

        if (!respuesta.ok) {
            throw new Error(
                "No se pudo cargar el catálogo"
            );
        }

        const libros = await respuesta.json();

        if (!Array.isArray(libros)) {
            throw new Error(
                "El catálogo no tiene un formato válido"
            );
        }

        if (controlador.signal.aborted) {
            return;
        }

        // Actualizar resultados sin recargar
        mostrarLibros(libros);

    } catch (error) {

        // Una petición cancelada no es un error
        if (error.name === "AbortError") {
            return;
        }

        console.error("Error AJAX:", error);

        catalogo.textContent =
            "No fue posible cargar los libros.";

        mensajeVacio.hidden = true;

    } finally {

        if (controladorActual === controlador) {
            controladorActual = null;
        }

    }
}

// =========================================
// MOSTRAR LOS LIBROS
// =========================================

function mostrarLibros(libros) {

    catalogo.innerHTML = "";

    const texto = normalizar(
        busqueda.value.trim()
    );

    const filtro = categoria.value;

    // Filtrar por búsqueda y categoría
    const resultados = libros.filter(libro => {

        const coincideTexto =
            normalizar(libro.titulo).includes(texto) ||
            normalizar(libro.autor).includes(texto);

        const coincideCategoria =
            filtro === "todos" ||
            libro.categoria === filtro;

        return coincideTexto && coincideCategoria;
    });

    // Mostrar aviso cuando no haya resultados
    mensajeVacio.hidden = resultados.length > 0;

    // Crear cada tarjeta
    resultados.forEach(libro => {

        const tarjeta = document.createElement("article");
        tarjeta.className = "libro-card";

        // =====================================
        // PORTADA
        // =====================================

        const portada = document.createElement("div");
        portada.className = "portada-contenedor";

        const imagen = document.createElement("img");

        imagen.src = libro.imagen ||
            `assets/images/${libro.id}.png`;

        imagen.alt = `Portada de ${libro.titulo}`;
        imagen.loading = "lazy";

        imagen.onerror = () => {
            imagen.remove();
            portada.textContent = "Portada pendiente";
        };

        portada.appendChild(imagen);

        // =====================================
        // INFORMACIÓN
        // =====================================

        const titulo = document.createElement("h3");
        titulo.textContent = libro.titulo;

        const autor = document.createElement("p");
        autor.className = "autor";
        autor.textContent = libro.autor;

        const precio = document.createElement("p");
        precio.className = "precio";
        precio.textContent = formatoPrecio(libro.precio);

        // =====================================
        // VER DETALLES
        // =====================================

        const detalles = document.createElement("a");
        detalles.className = "btn-detalles";
        detalles.textContent = "Ver detalles";

        detalles.href =
            `contacto.html?libro=${encodeURIComponent(libro.id)}`;

        // =====================================
        // AGREGAR AL CARRITO
        // =====================================

        const agregar = document.createElement("button");
        agregar.type = "button";
        agregar.className = "btn-agregar";
        agregar.textContent = "Agregar al carrito";

        agregar.addEventListener("click", () => {
            agregarAlCarrito(libro);
        });

        // =====================================
        // ARMAR TARJETA
        // =====================================

        tarjeta.append(
            portada,
            titulo,
            autor,
            precio,
            detalles,
            agregar
        );

        catalogo.appendChild(tarjeta);

    });
}

// =========================================
// AGREGAR LIBRO AL CARRITO
// =========================================

function agregarAlCarrito(libro) {

    let carrito = [];

    try {

        const guardado = JSON.parse(
            localStorage.getItem("tintaverso_carrito")
        );

        if (Array.isArray(guardado)) {
            carrito = guardado;
        }

    } catch (error) {
        console.error(
            "Error al leer el carrito:",
            error
        );
    }

    // Comprobar si ya existe el libro
    const existente = carrito.find(
        producto => producto.id === libro.id
    );

    if (existente) {

        existente.cantidad += 1;

    } else {

        carrito.push({
            id: libro.id,
            titulo: libro.titulo,
            autor: libro.autor,
            precio: libro.precio,
            imagen: libro.imagen ||
                `assets/images/${libro.id}.png`,
            cantidad: 1
        });

    }

    // Guardar productos
    localStorage.setItem(
        "tintaverso_carrito",
        JSON.stringify(carrito)
    );

    // =====================================
    // NOTIFICACIÓN
    // =====================================

    const anterior = document.querySelector(
        ".aviso-carrito"
    );

    if (anterior) {
        anterior.remove();
    }

    const aviso = document.createElement("div");
    aviso.className = "aviso-carrito";
    aviso.setAttribute("role", "status");

    aviso.textContent =
        `"${libro.titulo}" agregado al carrito`;

    document.body.appendChild(aviso);

    setTimeout(() => {
        aviso.remove();
    }, 2500);
}

// =========================================
// BÚSQUEDA EN TIEMPO REAL CON AJAX
// =========================================

busqueda.addEventListener("input", () => {

    // Evitar realizar una petición
    // por cada pulsación demasiado rápida
    clearTimeout(temporizadorBusqueda);

    // Cancelar la búsqueda anterior
    if (controladorActual) {
        controladorActual.abort();
    }

    // Esperar 300 ms después de escribir
    temporizadorBusqueda = setTimeout(() => {
        cargarLibrosAjax();
    }, 300);

});

// =========================================
// FILTRO POR CATEGORÍA
// =========================================

categoria.addEventListener("change", () => {

    clearTimeout(temporizadorBusqueda);

    cargarLibrosAjax();

});

// =========================================
// INICIAR INVENTARIO
// =========================================

cargarLibrosAjax();
