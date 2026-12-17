
// ========================================
// ELEMENTOS DEL FORMULARIO
// ========================================

const formulario = document.getElementById("form-contacto");

const nombre = document.getElementById("nombre");
const correo = document.getElementById("correo");
const asunto = document.getElementById("asunto");
const mensaje = document.getElementById("mensaje");

const libroConsulta = document.getElementById("libro-consulta");
const nombreLibro = document.getElementById("nombre-libro");
const estadoEnvio = document.getElementById("estado-envio");

// ========================================
// NOTIFICACIONES
// ========================================

function notificar(texto, correcto = true) {

    if (typeof Toastify === "function") {
        Toastify({
            text: texto,
            duration: 3500,
            gravity: "top",
            position: "right",
            close: true,
            style: {
                background: correcto
                    ? "#23382E"
                    : "#9A423A",
                color: "#F0E4CB",
                borderRadius: "6px"
            }
        }).showToast();

    } else {
        console.log(texto);
    }
}

// ========================================
// CONSULTAR LIBRO SELECCIONADO
// ========================================

async function cargarLibroSeleccionado() {

    // Obtener el parámetro de la URL
    const parametros = new URLSearchParams(window.location.search);
    const libroId = parametros.get("libro");

    // Si entró desde el menú Contacto, no
    // hay ningún libro preseleccionado.
    if (!libroId) {
        return;
    }

    try {
        // Cargar datos de los libros
        const respuesta = await fetch("data/libros.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el catálogo");
        }

        const libros = await respuesta.json();

        // Buscar el libro indicado en la URL
        const libro = libros.find(
            item => item.id === libroId
        );

        if (!libro) {
            console.warn("Libro no encontrado:", libroId);
            return;
        }

        // Mostrar el libro seleccionado
        libroConsulta.hidden = false;
        nombreLibro.textContent = libro.titulo;

        // Completar el asunto automáticamente
        asunto.value = `Consulta sobre ${libro.titulo}`;

        // Completar el mensaje automáticamente
        mensaje.value =
            `Hola, me gustaría obtener más información ` +
            `sobre el libro "${libro.titulo}" de ${libro.autor}. ` +
            `¿Podrían ayudarme?`;

    } catch (error) {
        console.error(
            "Error al obtener el libro:",
            error
        );
    }
}

// ========================================
// VALIDAR Y ENVIAR FORMULARIO
// ========================================

formulario.addEventListener("submit", (evento) => {

    // Evitar que se recargue la página
    evento.preventDefault();

    estadoEnvio.textContent = "";

    // Eliminar espacios innecesarios
    const nombreValor = nombre.value.trim();
    const correoValor = correo.value.trim();
    const asuntoValor = asunto.value.trim();
    const mensajeValor = mensaje.value.trim();

    // Validar campos vacíos
    if (
        !nombreValor ||
        !correoValor ||
        !asuntoValor ||
        !mensajeValor
    ) {
        notificar("Completa todos los campos.", false);
        return;
    }

    // Validar formato del correo
    correo.value = correoValor;

    if (!correo.validity.valid) {
        notificar(
            "Ingresa un correo electrónico válido.",
            false
        );
        correo.focus();
        return;
    }

    // Validar longitud del mensaje
    if (mensajeValor.length < 10) {
        notificar(
            "El mensaje debe tener al menos 10 caracteres.",
            false
        );
        mensaje.focus();
        return;
    }

    // Los campos son válidos.
    // Simulación de envío, sin servidor.
    console.log("Consulta validada:", {
        nombre: nombreValor,
        correo: correoValor,
        asunto: asuntoValor,
        mensaje: mensajeValor
    });

    notificar("¡Mensaje enviado correctamente!");

    estadoEnvio.textContent =
        "Tu consulta se ha registrado en esta demostración.";

    // Limpiar campos
    formulario.reset();

    // Ocultar libro seleccionado
    libroConsulta.hidden = true;
    nombreLibro.textContent = "";

});

// ========================================
// INICIAR
// ========================================

cargarLibroSeleccionado();
