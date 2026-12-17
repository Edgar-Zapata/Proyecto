
// =====================================
// CARRITO DE TINTA & VERSO
// =====================================

const CLAVE_CARRITO = "tintaverso_carrito";

const listaProductos = document.getElementById("lista-productos");
const carritoVacio = document.getElementById("carrito-vacio");

const cantidadProductos = document.getElementById("cantidad-productos");
const subtotalElemento = document.getElementById("subtotal");
const totalElemento = document.getElementById("total");

const botonVaciar = document.getElementById("btn-vaciar");
const botonFinalizar = document.getElementById("btn-finalizar");
const estadoCarrito = document.getElementById("estado-carrito");

// =====================================
// FORMATO DE PRECIOS
// =====================================

function formatoPrecio(valor) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        maximumFractionDigits: 0
    }).format(valor) + " MXN";
}

// =====================================
// LEER PRODUCTOS GUARDADOS
// =====================================

function cargarCarrito() {
    try {
        const datos = JSON.parse(
            localStorage.getItem(CLAVE_CARRITO)
        );

        return Array.isArray(datos) ? datos : [];

    } catch (error) {
        console.error("Error al leer carrito:", error);
        return [];
    }
}

let carrito = cargarCarrito();

// =====================================
// GUARDAR CARRITO
// =====================================

function guardarCarrito() {
    localStorage.setItem(
        CLAVE_CARRITO,
        JSON.stringify(carrito)
    );
}

// =====================================
// CAMBIAR CANTIDADES
// =====================================

function cambiarCantidad(id, cambio) {

    const producto = carrito.find(
        item => item.id === id
    );

    if (!producto) {
        return;
    }

    const nuevaCantidad = producto.cantidad + cambio;

    // La cantidad mínima es 1
    if (nuevaCantidad < 1) {
        return;
    }

    producto.cantidad = nuevaCantidad;

    guardarCarrito();
    mostrarCarrito();
}

// =====================================
// ELIMINAR PRODUCTO
// =====================================

function eliminarProducto(id) {

    carrito = carrito.filter(
        producto => producto.id !== id
    );

    guardarCarrito();
    mostrarCarrito();

    estadoCarrito.textContent =
        "Producto eliminado del carrito.";
}

// =====================================
// MOSTRAR PRODUCTOS
// =====================================

function mostrarCarrito() {

    listaProductos.innerHTML = "";

    // Comprobar si hay productos
    carritoVacio.hidden = carrito.length > 0;

    let subtotal = 0;
    let cantidadTotal = 0;

    carrito.forEach(producto => {

        subtotal += producto.precio * producto.cantidad;
        cantidadTotal += producto.cantidad;

        // Tarjeta del producto
        const tarjeta = document.createElement("article");
        tarjeta.className = "carrito-tarjeta";

        // Portada
        const portada = document.createElement("div");
        portada.className = "carrito-portada";

        const imagen = document.createElement("img");
        imagen.src = producto.imagen;
        imagen.alt = `Portada de ${producto.titulo}`;

        imagen.onerror = () => {
            imagen.remove();
            portada.textContent = "Sin portada";
        };

        portada.appendChild(imagen);

        // Información del libro
        const detalles = document.createElement("div");
        detalles.className = "carrito-detalles";

        const titulo = document.createElement("h4");
        titulo.textContent = producto.titulo;

        const autor = document.createElement("p");
        autor.className = "carrito-autor";
        autor.textContent = producto.autor;

        const precio = document.createElement("p");
        precio.className = "carrito-precio";

        precio.textContent = formatoPrecio(
            producto.precio * producto.cantidad
        );

        // Controles
        const controles = document.createElement("div");
        controles.className = "carrito-controles";

        const cantidad = document.createElement("div");
        cantidad.className = "carrito-cantidad";

        // Botón disminuir
        const menos = document.createElement("button");
        menos.type = "button";
        menos.textContent = "−";
        menos.setAttribute(
            "aria-label",
            `Disminuir cantidad de ${producto.titulo}`
        );

        menos.disabled = producto.cantidad <= 1;

        menos.addEventListener("click", () => {
            cambiarCantidad(producto.id, -1);
        });

        // Cantidad actual
        const numero = document.createElement("span");
        numero.textContent = producto.cantidad;

        // Botón aumentar
        const mas = document.createElement("button");
        mas.type = "button";
        mas.textContent = "+";
        mas.setAttribute(
            "aria-label",
            `Aumentar cantidad de ${producto.titulo}`
        );

        mas.addEventListener("click", () => {
            cambiarCantidad(producto.id, 1);
        });

        cantidad.append(menos, numero, mas);

        // Botón eliminar
        const eliminar = document.createElement("button");
        eliminar.type = "button";
        eliminar.className = "carrito-eliminar";
        eliminar.textContent = "Eliminar";

        eliminar.addEventListener("click", () => {
            eliminarProducto(producto.id);
        });

        controles.append(cantidad, eliminar);

        detalles.append(
            titulo,
            autor,
            precio,
            controles
        );

        tarjeta.append(portada, detalles);

        listaProductos.appendChild(tarjeta);
    });

    // Actualizar resumen
    cantidadProductos.textContent = cantidadTotal;
    subtotalElemento.textContent = formatoPrecio(subtotal);
    totalElemento.textContent = formatoPrecio(subtotal);

    // Desactivar botones cuando esté vacío
    botonVaciar.disabled = carrito.length === 0;
    botonFinalizar.disabled = carrito.length === 0;
}

// =====================================
// VACIAR CARRITO
// =====================================

botonVaciar.addEventListener("click", () => {

    if (carrito.length === 0) {
        return;
    }

    const confirmar = window.confirm(
        "¿Deseas eliminar todos los productos del carrito?"
    );

    if (!confirmar) {
        return;
    }

    carrito = [];

    guardarCarrito();
    mostrarCarrito();

    estadoCarrito.textContent =
        "El carrito se ha vaciado correctamente.";
});

// =====================================
// FINALIZAR COMPRA (SIMULACIÓN)
// =====================================

botonFinalizar.addEventListener("click", () => {

    if (carrito.length === 0) {
        return;
    }

    const confirmar = window.confirm(
        "Esta es una compra de demostración. " +
        "¿Deseas confirmar tu pedido simulado?"
    );

    if (!confirmar) {
        return;
    }

    carrito = [];

    guardarCarrito();
    mostrarCarrito();

    estadoCarrito.textContent =
        "¡Pedido simulado confirmado! Gracias por comprar en Tinta & Verso.";
});

// =====================================
// INICIAR
// =====================================

mostrarCarrito();
