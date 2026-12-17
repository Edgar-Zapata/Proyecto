
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // SESIÓN DEL USUARIO
    // =====================================

    const CLAVE_SESION = "tintaverso_usuario";

    // Buscar el enlace Ingresar del menú
    const enlaceIngreso = document.querySelector(
        '.menu a[href="login.html"]'
    );

    if (!enlaceIngreso) {
        return;
    }

    // =====================================
    // OBTENER LA SESIÓN
    // =====================================

    let usuario = null;

    try {
        const datos = sessionStorage.getItem(
            CLAVE_SESION
        );

        if (datos) {
            usuario = JSON.parse(datos);
        }

    } catch (error) {
        console.error(
            "No se pudo recuperar la sesión:",
            error
        );

        sessionStorage.removeItem(CLAVE_SESION);
        return;
    }

    // Si no hay sesión, conservar Ingresar
    if (
        !usuario ||
        typeof usuario.nombre !== "string" ||
        !usuario.nombre.trim()
    ) {
        return;
    }

    // =====================================
    // MOSTRAR NOMBRE DEL USUARIO
    // =====================================

    const nombreUsuario = document.createElement(
        "span"
    );

    nombreUsuario.className = "usuario-sesion";

    nombreUsuario.textContent =
        `Hola, ${usuario.nombre.trim()}`;

    // Insertar nombre antes de Ingresar
    enlaceIngreso.before(nombreUsuario);

    // =====================================
    // CAMBIAR INGRESAR POR CERRAR SESIÓN
    // =====================================

    enlaceIngreso.textContent = "Cerrar sesión";
    enlaceIngreso.classList.add("enlace-salir");

    // =====================================
    // CERRAR SESIÓN
    // =====================================

    enlaceIngreso.addEventListener("click", (evento) => {

        evento.preventDefault();

        // Eliminar solamente la sesión
        sessionStorage.removeItem(CLAVE_SESION);

        // Regresar a la página principal
        window.location.href = "index.html";

    });

});
